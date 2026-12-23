"""Verify the shipped browser model without installing the optional generator dependency."""

import json
import runpy
import subprocess
from pathlib import Path

import numpy as np
import pytest

ROOT = Path(__file__).resolve().parents[1]
section = runpy.run_path(str(ROOT / "scripts/make-flutter.py"))["section"]


@pytest.fixture(scope="module")
def model():
    js = """
        import {readFileSync} from 'node:fs';
        import {readAtlas, simulate} from './model.js';
        const atlas = readAtlas(Uint8Array.from(readFileSync('atlas.bin')).buffer);
        const row = atlas.cases[3].critical;
        console.log(JSON.stringify({atlas, trace: simulate(atlas, row, 1).samples}));
    """
    return json.loads(
        subprocess.check_output(
            ["node", "--input-type=module", "-e", js], cwd=ROOT / "frontend/experiments/flutter"
        )
    )


def test_sweep_maps_and_modes(model):
    atlas = model["atlas"]
    assert (atlas["b"], atlas["omega"], atlas["dt"]) == (0.5, 40, 1 / 120)
    assert {(c["k"], c["z"]) for c in atlas["cases"]} == {
        (k, z) for k in (0.8, 1.0, 1.2) for z in (0, 0.01, 0.02)
    }
    for case in atlas["cases"]:
        critical = case["critical"]
        for row in [*case["rows"], critical]:
            a = section(row["u"], case["k"], case["z"])
            poles, vectors = np.linalg.eig(a)
            oscillating = sorted(poles[poles.imag > 0], key=lambda p: -p.real)
            assert len(oscillating) == 2 and np.all(poles[poles.imag == 0].real < 0)
            for actual, p in zip(row["poles"], oscillating, strict=True):
                np.testing.assert_allclose(
                    [actual["growth"], actual["omega"]], [p.real, p.imag], atol=1e-8
                )
            if row is not critical:
                assert (oscillating[0].real > 0) == (row["u"] > critical["u"])
            # Independent of the scaled series used by transition().
            step = (vectors * np.exp(poles * atlas["dt"])) @ np.linalg.inv(vectors)
            np.testing.assert_allclose(row["step"], step.ravel(), atol=1e-11, rtol=0)


def test_harmonic_balance(model):
    # Reconstruct lift and moment about the elastic axis in the frequency domain,
    # including apparent mass here instead of adding it to the structural matrix.
    def residual(h, alpha, s, v, k, z):
        w = s * h + (v + 0.7 * s) * alpha
        transfer = 0.5 + 0.165 * 0.0455 * v / (s + 0.0455 * v) + 0.335 * 0.3 * v / (s + 0.3 * v)
        lift = 2 * v * w * transfer + s * s * h + (v * s + 0.2 * s * s) * alpha
        moment = 0.3 * lift - 0.5 * s * s * h - (v * s + 0.225 * s * s) * alpha
        return [
            20 * ((s * s + 0.16 + 0.8 * z * s) * h + 0.1 * s * s * alpha) + lift,
            20 * (0.1 * s * s * h + 0.24 * (s * s + k + 2 * z * k**0.5 * s) * alpha) - moment,
        ]

    for case in model["atlas"]["cases"]:
        hit = case["critical"]
        s = 1j * hit["poles"][0]["omega"] / 40
        args = (s, hit["u"] / 20, case["k"], case["z"])
        dynamic = np.column_stack([residual(1, 0, *args), residual(0, 1, *args)])
        assert abs(np.linalg.det(dynamic)) < 1e-6


def test_reference_section_and_browser_response(model):
    hit = model["atlas"]["cases"][3]["critical"]
    assert hit["u"] / 20 == pytest.approx(2.17036, abs=1e-5)
    assert hit["poles"][0]["omega"] / (2 * np.pi) == pytest.approx(4.10196, abs=1e-5)
    poles, vectors = np.linalg.eig(section(hit["u"]))
    initial = np.linalg.solve(vectors, [0, np.pi / 180, 0, 0, 0, 0])
    assert len(model["trace"]) == 721
    for i, p in enumerate(model["trace"]):
        assert p["time"] == pytest.approx(i / 120)
        h, alpha, _, q, *_ = (vectors @ (initial * np.exp(poles * i / 120))).real
        np.testing.assert_allclose(
            [p["h"], p["alpha"], p["rate"]],
            [500 * h, np.degrees(alpha), np.degrees(q * 40)],
            atol=1e-8,
        )
