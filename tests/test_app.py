"""The lab's own behaviour: health, the protocol seam, and the maintenance switch."""

import json

import pytest


def test_health_reports_what_the_deployment_is_made_of(client):
    body = client.get("/health").json()

    assert body["status"] == "ok"
    assert body["app"]["name"]
    # The pin is surfaced at runtime so a deployed container can be asked what it is,
    # rather than being inferred from an image tag someone may have overridden.
    assert len(body["fenixspoon"]["pinned_commit"]) == 40
    assert body["jobs_enabled"] is True
    assert body["solvers"], "a lab with no solvers cannot run an experiment"


def test_solver_catalogue_is_not_empty_and_covers_the_airfoil(client):
    solvers = client.get("/api/v1/solvers").json()

    assert solvers
    usable = [s for s in solvers if "domain2d" in s["geometry_types"]]
    assert usable, "the airfoil experiment needs at least one domain2d solver"
    # The front-end builds its parameter form from this schema, so its absence is a
    # broken page rather than a cosmetic problem.
    assert all(s["params_schema"]["properties"] for s in usable)


def test_solver_catalogue_covers_the_magnetics_experiment(client):
    """The solenoid page asks for ``regions2d`` and builds its form from the schema it gets.

    Its two solvers do not agree on their parameters — the mock takes ``resolution`` and
    ``iterations``, the FEniCSx adapter takes ``mesh_size`` — which is precisely why the page
    reads them from here instead of hardcoding either. A solver publishing no properties would
    render an empty parameter panel.
    """
    solvers = client.get("/api/v1/solvers").json()

    usable = [s for s in solvers if "regions2d" in s["geometry_types"]]
    assert usable, "the magnetics experiment needs at least one regions2d solver"
    assert all(s["params_schema"]["properties"] for s in usable)


def test_the_mock_solver_is_always_present(client):
    """The lab must work without FEniCSx.

    Fenix Spoon's mock adapters are pure NumPy and register unconditionally; the FEniCSx
    ones register only where dolfinx imports. A deployment that lost the mock would take
    the public demo down with it whenever the worker image changed.
    """
    names = {s["name"] for s in client.get("/api/v1/solvers").json()}
    assert "mock.laplace2d" in names
    assert "mock.magnetostatics2d" in names


def test_a_mock_job_runs_to_a_result(client, airfoil_geometry):
    """The whole loop, over the wire: submit, stream, fetch, download."""
    submitted = client.post(
        "/api/v1/jobs",
        json={
            "solver": "mock.laplace2d",
            "geometry": airfoil_geometry,
            "params": {"resolution": 48, "iterations": 120},
        },
    )
    assert submitted.status_code == 202, submitted.text
    job_id = submitted.json()["job_id"]

    # The event stream is the supported way to wait: it ends on the terminal event, so
    # this cannot hang on a job that fails, and it needs no polling interval to tune.
    statuses = []
    with client.websocket_connect(f"/api/v1/jobs/{job_id}/events") as socket:
        while True:
            event = json.loads(socket.receive_text())
            if event["type"] == "status":
                statuses.append(event["status"])
                if event["status"] in {"done", "failed", "cancelled"}:
                    break

    assert statuses[-1] == "done", statuses

    result = client.get(f"/api/v1/jobs/{job_id}/result")
    assert result.status_code == 200
    body = result.json()

    # The two kinds do not agree on where their scalars live: `grid2d` has `fields`,
    # `mesh2d` has `point_fields` and no `fields` key at all. Read whichever the kind
    # implies rather than assuming, so this keeps passing if the default output changes.
    assert body["kind"] in {"grid2d", "mesh2d"}
    scalars = body["data"]["fields" if body["kind"] == "grid2d" else "point_fields"]
    assert scalars["speed"], "the page renders `speed` by default"
    # `seconds` is added by the job manager for every solve; the rest is adapter-defined.
    # The experiment page shows whatever is present, so it only needs one to be sure.
    assert body["stats"]["seconds"] >= 0

    artifact = next(a for a in body["artifacts"] if a["name"] == "solution.vtk")
    downloaded = client.get(artifact["url"])
    assert downloaded.status_code == 200
    assert downloaded.content.startswith(b"# vtk DataFile")


def test_a_magnetostatics_job_returns_the_fields_the_page_reads(client, solenoid_geometry):
    """The magnetics page needs three named fields, and derives a fourth from two of them.

    ``A`` and ``B`` are the physics; ``mu_r`` is what lets the page show where the iron is and
    what lets it compute H = |B| / (μ₀ μᵣ) in the browser. If the adapter stopped publishing
    ``mu_r`` the H option would silently disappear from the page, so its presence is asserted
    here rather than discovered later.
    """
    submitted = client.post(
        "/api/v1/jobs",
        json={
            "solver": "mock.magnetostatics2d",
            "geometry": solenoid_geometry,
            "params": {"resolution": 48, "iterations": 200, "write_vtk": False},
        },
    )
    assert submitted.status_code == 202, submitted.text
    job_id = submitted.json()["job_id"]

    with client.websocket_connect(f"/api/v1/jobs/{job_id}/events") as socket:
        while True:
            event = json.loads(socket.receive_text())
            if event["type"] == "status" and event["status"] in {"done", "failed", "cancelled"}:
                assert event["status"] == "done", event
                break

    body = client.get(f"/api/v1/jobs/{job_id}/result").json()
    scalars = body["data"]["fields" if body["kind"] == "grid2d" else "point_fields"]
    for name in ("A", "B", "mu_r"):
        assert scalars[name], f"the magnetics page renders `{name}`"

    # The iron has to have been rasterised somewhere, or the geometry never reached the solver
    # and the whole picture would be of a coil in empty air.
    assert max(scalars["mu_r"]) > 1.0
    # Current in, flux out: a solved magnetostatic problem with a source cannot be uniformly
    # zero. This is the cheapest assertion that the source term actually did something.
    assert max(abs(value) for value in scalars["B"]) > 0.0


def test_a_solid_job_comes_back_as_a_mesh3d_and_can_be_sliced(client, heatsink3d_geometry):
    """The 3-D pipeline end to end, and the part of it a page depends on.

    Two things are asserted and the second is the interesting one. A `mesh3d` arrives inline,
    which is protocol 1.17. And a `slice` through it comes back as a `grid2d` — the kind
    `<fs-viewer>` has drawn since 1.0 — which is why a solid is visible in this lab with no
    rendering code anywhere. That is upstream's ADR 0006 §6 working as advertised, and if it
    stops working the heat-sink page goes blank rather than erroring.
    """
    submitted = client.post(
        "/api/v1/jobs",
        json={
            "solver": "lab.heatsink3d",
            "geometry": heatsink3d_geometry,
            "params": {
                "cell_size": 0.003,
                "depth_cell_size": 0.006,
                "display_cell_size": 0.006,
                "decompose": False,
            },
        },
    )
    assert submitted.status_code == 202, submitted.text
    job_id = submitted.json()["job_id"]

    with client.websocket_connect(f"/api/v1/jobs/{job_id}/events") as socket:
        while True:
            event = json.loads(socket.receive_text())
            if event["type"] == "status" and event["status"] in {"done", "failed", "cancelled"}:
                assert event["status"] == "done", event
                break

    body = client.get(f"/api/v1/jobs/{job_id}/result").json()
    assert body["kind"] == "mesh3d"
    assert len(body["data"]["points"][0]) == 3
    assert body["data"]["point_fields"]["T"]
    assert body["metrics"]["thermal_resistance"] > 0.0

    cut = client.post(
        f"/api/v1/jobs/{job_id}/query",
        json={"field": "T", "op": "slice", "axis": "y", "value": 0.002, "samples": 32},
    )
    assert cut.status_code == 200, cut.text
    plane = cut.json()["result"]
    assert plane["kind"] == "grid2d"
    temperatures = [v for v in plane["data"]["fields"]["T"] if v == v]
    assert max(temperatures) > min(temperatures), "a slice through the base shows the spread"


def test_the_two_heat_sink_adapters_refuse_each_other_s_geometry(
    client, heatsink3d_geometry, solenoid_geometry
):
    """The refusal protocol 1.17 was admitted to make, in the lab that needed it.

    A `regions2d` carries an unwritten "per unit depth". Sent to a solver that means a body,
    the honest answer is a 422 naming the kinds it takes — not a number that is wrong by
    whatever the spreading resistance happened to be. The check runs both ways, because the
    reverse is the same failure with the roles swapped.
    """
    solid_to_plane = client.post(
        "/api/v1/jobs",
        json={"solver": "lab.heatsink2d", "geometry": heatsink3d_geometry, "params": {}},
    )
    assert solid_to_plane.status_code == 422, solid_to_plane.text
    assert "regions2d" in solid_to_plane.text

    plane_to_solid = client.post(
        "/api/v1/jobs",
        json={"solver": "lab.heatsink3d", "geometry": solenoid_geometry, "params": {}},
    )
    assert plane_to_solid.status_code == 422, plane_to_solid.text
    assert "regions3d" in plane_to_solid.text


def test_a_sensor_job_comes_back_with_the_calibration_beside_the_field(
    client, sensor_geometry
):
    """The exercise's own shape, end to end: one job, one field, and the curve it was read off.

    This is the first lab capability whose *answer* is a curve rather than a scalar, so the
    part worth asserting at this level is that both halves survive the wire. `series` is not
    in the default result level — a curve is bounded but it is still a numeric array — so a
    caller asks for it by name, and a page that forgot to would get the metrics and no plot.
    """
    submitted = client.post(
        "/api/v1/jobs",
        json={
            "solver": "lab.capacitor_axi2d",
            "geometry": sensor_geometry,
            "params": {"samples": 5, "cell_size": 5e-5, "truncation": 2.0, "resolution": 64},
        },
    )
    assert submitted.status_code == 202, submitted.text
    job_id = submitted.json()["job_id"]

    with client.websocket_connect(f"/api/v1/jobs/{job_id}/events") as socket:
        while True:
            event = json.loads(socket.receive_text())
            if event["type"] == "status" and event["status"] in {"done", "failed", "cancelled"}:
                assert event["status"] == "done", event
                break

    body = client.get(f"/api/v1/jobs/{job_id}/result").json()
    assert body["kind"] == "grid2d"
    assert set(body["data"]["fields"]) == {"V", "E"}

    metrics = body["metrics"]
    assert metrics["capacitance"] > metrics["parallel_plate"], "the fringe field is the point"
    assert metrics["dC_dz"] < 0.0
    # Filled in by the server from the `field`/`max` declaration, not by the adapter — which
    # is what makes that declaration a promise rather than a comment.
    assert metrics["e_max"] > 0.0

    curves = client.get(f"/api/v1/jobs/{job_id}/result?level=series").json()["series"]
    named = {curve["name"]: curve for curve in curves}
    assert set(named) == {"calibration", "tilt"}
    assert named["tilt"]["x"]["unit"] == "deg", "the unit the published fit was made in"


def test_the_same_outline_means_two_different_things_and_only_one_solver_takes_it(
    client, sensor_geometry, solenoid_geometry
):
    """Why `axisymmetric2d` had to be a kind of its own rather than a convention.

    The sensor's section *is* a legal `regions2d`: bounds starting at zero, one polygon inside
    them. Sent to a plane solver it would be accepted and quietly answered as a slice per unit
    depth — a wrong number with nothing on it to say so, since the two payloads differ only in
    what the first coordinate means. The 422 is that failure made visible, and it runs both
    ways because the reverse is the same mistake with the roles swapped.
    """
    as_a_slice = {**sensor_geometry, "type": "regions2d"}
    to_a_plane_solver = client.post(
        "/api/v1/jobs",
        json={"solver": "lab.capacitor_axi2d", "geometry": as_a_slice, "params": {}},
    )
    assert to_a_plane_solver.status_code == 422, to_a_plane_solver.text
    assert "axisymmetric2d" in to_a_plane_solver.text

    to_the_sensor = client.post(
        "/api/v1/jobs",
        json={"solver": "lab.heatsink2d", "geometry": sensor_geometry, "params": {}},
    )
    assert to_the_sensor.status_code == 422, to_the_sensor.text
    assert "regions2d" in to_the_sensor.text

    # And the section really is legal as a plane one, or the first refusal above would be
    # about the payload rather than about the kind.
    plane = client.post(
        "/api/v1/jobs",
        json={"solver": "mock.magnetostatics2d", "geometry": as_a_slice,
              "params": {"resolution": 32, "iterations": 20}},
    )
    assert plane.status_code == 202, plane.text
    assert solenoid_geometry["type"] == "regions2d"


def test_a_partially_overlapping_geometry_is_refused(client, solenoid_geometry):
    """The constraint the page's controls are shaped to respect.

    ``regions2d`` accepts regions that are disjoint or fully nested, and rejects outlines that
    properly cross, because that describes an ambiguous material assignment. The solenoid page
    measures its winding outward from the core precisely so no slider combination can produce
    this — and the refusal is the reason that design is worth the trouble.
    """
    overlapping = {
        **solenoid_geometry,
        "regions": [
            solenoid_geometry["regions"][0],
            {
                "name": "straddles_the_core",
                "shape": {
                    "type": "polygon2d",
                    "points": [[0.0, -0.01], [0.02, -0.01], [0.02, 0.01], [0.0, 0.01]],
                },
                "material": {"current_density": 1.0e6},
            },
        ],
    }

    response = client.post(
        "/api/v1/jobs",
        json={"solver": "mock.magnetostatics2d", "geometry": overlapping, "params": {}},
    )
    assert response.status_code == 422


def test_an_oversized_job_is_refused_with_an_explanation(client, airfoil_geometry, monkeypatch):
    """The cell budget must reach the visitor as prose, not as a bare 422.

    The page prints the server's `detail` straight onto the status line, which is the
    only way someone who has just dragged a slider learns *why* nothing happened. The
    budget is lowered here rather than the request inflated, so the assertion does not
    depend on the largest resolution the solver's schema happens to allow.
    """
    monkeypatch.setenv("FENIXSPOON_MAX_CELLS", "1000")
    from starlette.testclient import TestClient

    from physics_lab.main import create_app

    with TestClient(create_app()) as tight:
        response = tight.post(
            "/api/v1/jobs",
            json={
                "solver": "mock.laplace2d",
                "geometry": airfoil_geometry,
                "params": {"resolution": 512},
            },
        )

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert isinstance(detail, str), "a budget refusal must be prose a page can print"
    assert "cells" in detail and "limit" in detail


def test_unknown_solver_is_a_404(client, airfoil_geometry):
    response = client.post(
        "/api/v1/jobs",
        json={"solver": "lab.does-not-exist", "geometry": airfoil_geometry, "params": {}},
    )
    assert response.status_code == 404


@pytest.mark.parametrize("value", ["false", "0", "no"])
def test_maintenance_mode_refuses_new_jobs_but_keeps_the_site_up(
    client, airfoil_geometry, monkeypatch, value
):
    """Turning solves off must not turn the lab off.

    This is the operational lever a public demo needs when the box is busy: the site, the
    catalogue and every finished result stay reachable, and only new work is refused.
    """
    monkeypatch.setenv("PHYSICS_LAB_JOBS_ENABLED", value)

    submitted = client.post(
        "/api/v1/jobs",
        json={"solver": "mock.laplace2d", "geometry": airfoil_geometry, "params": {}},
    )
    assert submitted.status_code == 503
    assert "Retry-After" in submitted.headers

    # Everything else still answers, including the front-end's own signal.
    assert client.get("/").status_code == 200
    assert client.get("/api/v1/solvers").status_code == 200
    assert client.get("/health").json()["jobs_enabled"] is False


def test_jobs_enabled_by_default(client, airfoil_geometry):
    response = client.post(
        "/api/v1/jobs",
        json={"solver": "mock.laplace2d", "geometry": airfoil_geometry, "params": {}},
    )
    assert response.status_code == 202


@pytest.mark.parametrize(
    "path",
    [
        "/",
        "/experiments/divergence/",
        "/shared/i18n.js",
        "/shared/strings/it.js",
        "/shared/strings/en.js?v=divergence",
    ],
)
def test_static_files_revalidate_across_releases(client, path):
    response = client.get(path)
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-cache"
    cached = client.get(path, headers={"If-None-Match": response.headers["etag"]})
    assert cached.status_code == 304
    assert cached.headers["cache-control"] == "no-cache"
    assert not cached.content
