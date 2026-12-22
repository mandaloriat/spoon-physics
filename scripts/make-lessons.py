"""Generate the classroom sweeps using the bench requests in lesson-inputs.json.

Run from the root of a dev checkout with python scripts/make-lessons.py. The snapshots
contain the initial job payloads, with translated boundary descriptions omitted.
No solver, job queue or student record is needed on the projector.
"""

import base64
import json
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from fenixspoon.geometry import Geometry
from fenixspoon.solvers.base import SolverContext
from fenixspoon.solvers.registry import get_solver
from pydantic import TypeAdapter

import physics_lab.solvers  # noqa: F401 - register the lab adapters

HERE = Path(__file__).resolve().parent
INPUTS = json.loads((HERE / "lesson-inputs.json").read_text())
OUTPUT = HERE.parent / "frontend" / "assets" / "lessons.json"
STEPS = {"truss": range(10, 61, 5), "heatsink": range(1, 21), "sensor": range(60, 181, 10)}


def sample(name, value):
    job = deepcopy(INPUTS[name])
    geometry, params = job["geometry"], job["params"]
    if name == "truss":
        for point in params["nodes"][9:]:
            point[1] = value / 10
    elif name == "heatsink":
        params["fin_count"] = value
    else:
        delta = (value - 90) * 1e-6
        geometry["bounds"][3] += delta
        for point in geometry["regions"][0]["shape"]["points"]:
            point[1] += delta
    adapter = get_solver(job["solver"])
    with TemporaryDirectory() as folder:
        ctx = SolverContext(
            progress_cb=lambda _: None, artifact_dir=Path(folder), conditions=job.get("conditions")
        )
        result = adapter().solve(
            TypeAdapter(Geometry).validate_python(geometry), adapter.Params(**params), ctx
        )
        if name == "truss":
            report = json.loads((Path(folder) / "report.json").read_text())
            metrics = report["metrics"]
            return {
                "x": value / 10,
                "y": round(metrics["deflection_max"] * 1000, 3),
                "ratio": round(metrics["utilisation_max"], 3),
                "movement": np.round(report["displacement"], 6).tolist(),
                "forces": np.round(np.array(report["members"]["force"]) / 1000, 2).tolist(),
            }
        if name == "heatsink":
            field = result.data
            temp = np.asarray(field["fields"]["T"])
            metal = np.asarray(field["mask"]) == 0
            low, high = temp[metal].min(), temp[metal].max()
            assert np.isclose(high, params["t_ambient"] + result.metrics["t_rise"])
            # 0 = air, 1..255 = local temperature between the indicated limits.
            pixels = np.zeros(temp.shape, dtype=np.uint8)
            pixels[metal] = 1 + np.rint(254 * (temp[metal] - low) / (high - low))
            return {
                "x": value,
                "y": round(float(high), 3),
                "low": round(float(low), 3),
                "shape": field["shape"],
                "field": base64.b64encode(pixels).decode(),
            }
        return {"x": value, "y": round(float(result.metrics["capacitance"]) * 1e12, 4)}


def generate():
    data = {"members": INPUTS["truss"]["params"]["members"]}
    for name, steps in STEPS.items():
        data[name] = [sample(name, value) for value in steps]
        print(name, [(r["x"], r["y"]) for r in data[name]], flush=True)
    OUTPUT.write_text(json.dumps(data, indent=2, allow_nan=False) + "\n")


if __name__ == "__main__":
    generate()
