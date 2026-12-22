#!/usr/bin/env python3
"""Regenerate the homepage wind tunnel after building the pinned widgets.

Run from a dev install with Node available. The editor sends a sampled spline, not
the analytic NACA curve used in make-thumbnails.py. Use the actual browser modules
so the homepage has the same lift as a default bench run at the selected angle.
"""

import json
import struct
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from fenixspoon.geometry import Domain2D
from fenixspoon.solvers.base import SolverContext

from physics_lab.solvers.airfoil_panel2d import AirfoilPanel2D

FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
BOUNDS = (-0.4, -0.36, 1.4, 0.36)
ANGLES = (-4, 8)


def generate() -> bytes:
    script = """
        import { controlPoints } from './experiments/airfoil/naca.js';
        import { isa } from './shared/atmosphere.js';
        import { sampleClosedSpline } from './vendor/fenix-spoon/geometry-2d/spline.js';
        const points = sampleClosedSpline(controlPoints({ m: 0.02, p: 0.4, t: 0.12 }), 16);
        console.log(JSON.stringify({ points, rho: isa(0).density }));
    """
    inputs = json.loads(
        subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=FRONTEND)
    )
    geometry = Domain2D.model_validate(
        {
            "type": "domain2d",
            "bounds": BOUNDS,
            "obstacle": {"type": "polygon2d", "points": inputs["points"]},
        }
    )
    solver = AirfoilPanel2D()
    fields, lifts = [], []
    for angle in ANGLES:
        params = solver.Params(alpha_deg=angle, rho=inputs["rho"], resolution=160)
        with TemporaryDirectory() as directory:
            ctx = SolverContext(progress_cb=lambda _: None, artifact_dir=Path(directory))
            data = solver.solve(geometry, params, ctx).data
            report = json.loads((Path(directory) / "report.json").read_text())
        lifts.append(report["metrics"]["l_prime"])
        fields.append(np.asarray(data["vector_fields"]["velocity"]))

    # Ten little-endian doubles, then four signed cm/s components per node.
    # Masked nodes have zero velocity in both fields. Keep lift in full precision.
    header = struct.pack("<10d", *data["shape"], *BOUNDS, *ANGLES, *lifts)
    values = np.rint(100 * np.column_stack(fields))
    assert np.isfinite(values).all() and np.max(np.abs(values)) < 32768
    assert np.array_equal(np.all(values == 0, axis=1), data["mask"])
    return header + values.astype("<i2").tobytes()


if __name__ == "__main__":
    (FRONTEND / "assets" / "wing.bin").write_bytes(generate())
