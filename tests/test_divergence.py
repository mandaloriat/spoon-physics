import numpy as np
import pytest
from fenixspoon.geometry import Domain2D, Polygon2D
from fenixspoon.protocol import ResultEnvelope
from fenixspoon.solvers.base import SolverContext
from pydantic import ValidationError

from physics_lab.solvers.airfoil_geometry import naca4_outline
from physics_lab.solvers.divergence import Divergence


def run(camber=0, **kw):
    xy = naca4_outline(camber, 0.4, 0.12, per_surface=60)
    domain = Domain2D(obstacle=Polygon2D(points=xy[:-1].tolist()))
    result = Divergence().solve(domain, Divergence.Params(**kw), SolverContext(lambda _: None))
    ResultEnvelope(job_id="j-test", kind=result.kind, data=result.data, stats=result.stats)
    curves = {t["name"]: np.array(t["values"]) for t in result.data["traces"]}
    assert result.metrics.keys() <= {m.name for m in Divergence.metrics}
    return result, curves


def test_coupled_panel_loads_and_distributed_equilibrium():
    r, curves = run()
    m = r.metrics
    assert 58 < m["critical_speed"] < 64
    assert abs(m["relative_error"]) < 1e-4
    assert m["bending"] > m["rigid_bending"] > 0
    assert curves["twist"][0] == 0
    assert np.all(np.diff(curves["twist"]) > 0)
    assert r.residual < 1e-9
    # Uniform beam with uniform rigid incidence. The analytical tip twist is
    # independent of the structural discretisation.
    k = np.sqrt(m["q"] * m["moment_slope"] / 12000)
    assert m["tip"] == pytest.approx(2 * (1 / np.cos(4 * k) - 1), rel=0.001)


def test_front_axis_and_supercritical_are_distinct():
    r, curves = run(axis=0.17)
    assert "critical_speed" not in r.metrics
    assert curves["twist"][-1] < 0
    assert r.metrics["bending"] < r.metrics["rigid_bending"]
    r, curves = run(speed=70)
    assert r.warnings and "critical_speed" in r.metrics
    assert "tip" not in r.metrics and "elastic" not in curves
    assert "twist" not in curves and "rigid" in curves


def test_stiffness_scaling_and_variable_wing():
    base, _ = run()
    stiff, _ = run(gj=48000, alpha=-3)
    assert stiff.metrics["critical_speed"] == pytest.approx(2 * base.metrics["critical_speed"])
    variable, curves = run(camber=0.02, taper=0.6, stiffness_ratio=0.8, speed=0)
    assert "relative_error" not in variable.metrics
    assert curves["chord"][-1] == pytest.approx(0.6)
    assert variable.metrics["tip"] == 0
    assert variable.metrics["moment_slope"] != pytest.approx(base.metrics["moment_slope"])


def test_large_angles_warn_and_inputs_are_bounded():
    r, _ = run(speed=55)
    assert r.warnings and "tip" in r.metrics
    for kw in (dict(elements=999), dict(gj=0), dict(speed=np.nan)):
        with pytest.raises(ValidationError):
            Divergence.Params(**kw)
