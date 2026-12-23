"""Check the model shipped to browsers against the worked example and analytic motion."""

import json
import subprocess
from pathlib import Path

import numpy as np
import pytest

LAB = Path(__file__).resolve().parents[1] / "frontend/experiments/longitudinal"
DATA = json.loads((LAB / "flight.json").read_text())


def test_cherokee_reference():
    assert DATA["speed"] == 50 and DATA["dt"] == 0.02
    assert [c["gain"] for c in DATA["cases"]] == [0, 0.03, 0.06, 0.09]
    pairs = DATA["cases"][0]["modes"]
    np.testing.assert_allclose(
        [[p["growth"], p["omega"]] for p in pairs],
        [[-2.4663, 3.4056], [-0.0279, 0.2452]],
        atol=5e-5,
    )
    # The control should increase short-period damping, not reverse its sign.
    assert np.all(np.diff([c["modes"][0]["growth"] for c in DATA["cases"]]) < 0)


def browser_trace(gain):
    js = """
        import {readFileSync} from 'node:fs';
        import {simulate,validate} from './model.js';
        const model=validate(JSON.parse(readFileSync('flight.json')));
        const options={command:'doublet',duration:0.6,amplitude:1,gain:Number(process.argv[1])};
        console.log(JSON.stringify(simulate(model,options)));
    """
    return json.loads(
        subprocess.check_output(["node", "--input-type=module", "-e", js, str(gain)], cwd=LAB)
    )


@pytest.mark.parametrize("gain", [0, 0.03, 0.06, 0.09])
def test_doublet_matches_continuous_solution(gain):
    # Independent descriptor form E x_dot = F x + G delta. Keep M_wdot on
    # the left. Integrate the modal step response analytically, including h.
    e = np.eye(4)
    e[2, 1] = 0.0197
    f = np.array(
        [
            [-0.06728, 0.02323, 0, -9.80665],
            [-0.396, -1.729, 50, 0],
            [0, -0.2772, -2.207, 0],
            [0, 0, 1, 0],
        ]
    )
    g = np.array([0, -17.01, -44.71, 0])
    f[:, 2] += gain * g
    poles, vectors = np.linalg.eig(np.linalg.solve(e, f))
    weights = np.linalg.solve(e @ vectors, g)
    t = np.arange(4001) / 50
    modal = np.zeros((len(t), 4), dtype=complex)
    integral = np.zeros_like(modal)
    for start, amplitude in [(0, -1), (0.6, 2), (1.2, -1)]:
        elapsed = np.maximum(0, t[:, None] - start)
        step = np.expm1(poles * elapsed) / poles
        modal += np.radians(amplitude) * weights * step
        integral += np.radians(amplitude) * weights * (step - elapsed) / poles
    u, w, q, pitch = (vectors @ modal.T).real
    height = (np.array([0, -1, 0, 50]) @ vectors @ integral.T).real
    fast = abs(poles.imag) > 1
    short = (vectors[3, fast] @ modal[:, fast].T).real
    pilot = np.where(t < 0.6, -1, np.where(t < 1.2, 1, 0))
    reference = {
        "time": t,
        "pilot": pilot,
        "elevator": pilot + gain * np.degrees(q),
        "speed": 50 + u,
        "height": height,
        "q": np.degrees(q),
        "alpha": np.degrees(w / 50),
        "pitch": np.degrees(pitch),
        "gamma": np.degrees(pitch - w / 50),
        "fast": np.degrees(short),
        "slow": np.degrees(pitch - short),
    }
    trace = browser_trace(gain)
    for key, expected in reference.items():
        np.testing.assert_allclose(
            [r[key] for r in trace], expected, atol=1e-9, rtol=0, err_msg=key
        )
