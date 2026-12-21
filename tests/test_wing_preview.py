"""Cross-check the deployed browser data against the panel method, including the field."""

import json
import subprocess
from pathlib import Path

import numpy as np

from physics_lab.solvers.airfoil import coefficients
from physics_lab.solvers.airfoil_geometry import read_profile, resample
from physics_lab.solvers.panel import inside, solve_sweep, velocity_at

FRONTEND = Path(__file__).resolve().parents[1] / "frontend"


def test_preview_matches_direct_solves():
    # Exercise the actual JS decoder, angle weights and default editor spline. A change
    # to the editor or solver must be reflected in the committed asset.
    script = """
        import {readFileSync} from 'node:fs';
        import {readBasis} from './shared/wing-basis.js';
        import {isa} from './shared/atmosphere.js';
        import {controlPoints} from './experiments/airfoil/naca.js';
        import {sampleClosedSpline} from './vendor/fenix-spoon/geometry-2d/spline.js';
        const bytes = Uint8Array.from(readFileSync('assets/wing.bin'));
        const preview = readBasis(bytes.buffer);
        const points = sampleClosedSpline(controlPoints({ m: 0.02, p: 0.4, t: 0.12 }), 16);
        const angles = Array.from({length:121}, (_,i) => (i-40)/10);
        console.log(JSON.stringify({points, rho:isa(0).density, angles,
          lift:angles.map(a => preview(a).lift), field:preview(4.6).data}));
    """
    result = json.loads(
        subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=FRONTEND)
    )
    profile = read_profile(np.asarray(result["points"]))
    nodes = resample(profile, 320)
    angles = np.radians(result["angles"]) - profile.chord_angle
    solutions = solve_sweep(nodes, 40, angles)
    lifts = [coefficients(solution, profile.chord, result["rho"]).l_prime for solution in solutions]
    np.testing.assert_allclose(result["lift"], lifts, rtol=0, atol=1e-8)

    # The geometry is aligned with the axes for this preset. Compare every unmasked
    # sample, allowing half of the 0.01 m/s quantisation step times the angular weights.
    assert profile.chord_angle == 0 and np.all(profile.leading_edge == 0)
    field = result["field"]
    ny, nx = field["shape"]
    x0, y0, x1, y1 = field["bounds"]
    x, y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    points = np.column_stack([x.ravel(), y.ravel()])
    mask = inside(points, nodes)
    np.testing.assert_array_equal(field["mask"], mask)
    direct = velocity_at(points[~mask], solutions[result["angles"].index(4.6)])
    actual = np.asarray(field["vector_fields"]["velocity"])[~mask]
    np.testing.assert_allclose(actual, direct, rtol=0, atol=0.0051)
