"""Section flow, stationary cuts and dynamic load recovery at a common station."""

import json

import numpy as np
import pytest
from fenixspoon.geometry import Domain2D, Polygon2D
from fenixspoon.solvers.base import SolverContext
from pydantic import ValidationError

from physics_lab.solvers.airfoil_geometry import naca4_outline, read_profile, resample
from physics_lab.solvers.divergence import PANELS, Divergence
from physics_lab.solvers.panel import solve, velocity_at


def run(tmp_path, **params):
    xy = naca4_outline(0, 0.4, 0.12, per_surface=60)
    geometry = Domain2D(obstacle=Polygon2D(points=xy[:-1].tolist()))
    ctx = SolverContext(lambda _: None, artifact_dir=tmp_path)
    r = Divergence().solve(geometry, Divergence.Params(fields=True, **params), ctx)
    assert ctx.artifacts[0]["name"] == "wing.json"
    payload = json.loads((tmp_path / "wing.json").read_text())
    return r, payload["flow"], payload["frames"]


def test_velocity_superposition_and_mask(tmp_path):
    _, flow, _ = run(tmp_path)
    x0, z0, x1, z1 = flow["bounds"]
    points = np.column_stack(
        [
            a.ravel()
            for a in np.meshgrid(np.linspace(x0, x1, flow["nx"]), np.linspace(z1, z0, flow["nz"]))
        ]
    )
    basis = np.array(flow["basis"]).reshape(-1, 4)
    mask = np.array(flow["exterior"], dtype=bool)
    assert not mask.all() and mask.any()
    np.testing.assert_array_equal(basis[~mask], 0)
    xy = naca4_outline(0, 0.4, 0.12, per_surface=60)
    nodes = resample(read_profile(xy), PANELS)
    a = 0.07
    uv = basis[:, :2] * np.cos(a) + basis[:, 2:] * np.sin(a)
    check = np.flatnonzero(mask)[::47]
    np.testing.assert_allclose(uv[check], velocity_at(points[check], solve(nodes, 1, a)), atol=1e-6)


def test_nominal_box_and_cut_boundary_conditions(tmp_path):
    r, _, frames = run(tmp_path)
    for name in ("bending", "torque", "sigma", "tau", "shear"):
        assert frames[name][0][-1] == 0
    assert frames["bending"][0][0] == pytest.approx(r.metrics["bending"])
    assert frames["torque"][0][0] == pytest.approx(r.metrics["torque"])
    assert frames["tau"][0][0] == pytest.approx(
        r.metrics["torque"] / (2 * 0.30 * 0.08 * 0.0015) / 1e6
    )
    assert frames["sigma"][0][0] == pytest.approx(-86.634, abs=0.01)
    _, _, thick = run(tmp_path, wall=3)
    for name in ("sigma", "tau"):
        np.testing.assert_allclose(np.array(thick[name]) * 2, frames[name], atol=2e-8)
    np.testing.assert_allclose(frames["deflection"], thick["deflection"])


def test_gust_starts_from_static_equilibrium_and_returns_to_it(tmp_path):
    _, _, stationary = run(tmp_path)
    _, _, frames = run(tmp_path, gust=1)
    assert frames["frequencies"] == pytest.approx([5.53, 11.18], abs=0.01)
    assert len(frames["gust"]) == 241
    assert max(frames["gust"]) == 1
    assert not any(frames["gust"][48:])
    for name in ("normal", "twist", "deflection", "bending", "sigma", "tau"):
        np.testing.assert_allclose(frames[name][0], stationary[name][0])
        np.testing.assert_allclose(frames[name][-1], stationary[name][0], rtol=0.001, atol=0.001)
    assert np.min(frames["sigma"]) == pytest.approx(-149.15, abs=0.1)
    assert np.max(frames["deflection"]) == pytest.approx(0.1615, abs=0.001)
    _, _, fine = run(tmp_path, gust=1, elements=96)
    np.testing.assert_allclose(
        np.array(fine["bending"])[:, 0], np.array(frames["bending"])[:, 0], rtol=0.002
    )


def test_above_divergence_only_rigid_flow_is_available(tmp_path):
    r, flow, frames = run(tmp_path, gust=1, speed=70)
    assert frames is None and flow["basis"] and r.warnings
    with pytest.raises(ValidationError):
        Divergence.Params(gust=1, speed=0, fields=True)
    with pytest.raises(ValidationError):
        Divergence.Params(gust=1)
