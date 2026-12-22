"""Lesson readouts match the real lab adapters at representative slider stops."""

import base64
import json
import runpy
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
GENERATOR = runpy.run_path(str(ROOT / "scripts" / "make-lessons.py"))
DATA = json.loads((ROOT / "frontend" / "assets" / "lessons.json").read_text())


@pytest.mark.parametrize("name", ["truss", "heatsink", "sensor"])
def test_lesson_samples(name):
    steps = GENERATOR["STEPS"][name]
    assert [row["x"] for row in DATA[name]] == [v / 10 if name == "truss" else v for v in steps]
    for i in [0, len(steps) // 2, -1]:
        row = DATA[name][i]
        result = GENERATOR["sample"](name, steps[i])
        assert result["y"] == pytest.approx(row["y"], abs=0.002)
        if name == "truss":
            assert len(row["forces"]) == len(DATA["members"])
            assert result["ratio"] == pytest.approx(row["ratio"], abs=0.001)
        if name == "heatsink":
            ny, nx = row["shape"]
            assert len(base64.b64decode(row["field"])) == nx * ny
            assert row["low"] < row["y"]
