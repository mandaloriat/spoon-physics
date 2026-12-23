"""Generate exact zero-order-hold maps for the PA-28 teaching example.

See docs/longitudinal.md for conventions and the source of the derivatives.
Fenix Spoon is required only when regenerating the checked-in JSON.
"""

import json
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[1] / "frontend/experiments/longitudinal/flight.json"
DT = 0.02
U0 = 50.0
GAINS = (0, 0.03, 0.06, 0.09)


def plant():
    """States [u, w, q, theta]. Positive elevator trailing edge down, radians."""
    # Follow the worked example's w equation (coefficient of q is U0).
    a = np.array(
        [
            [-0.06728, 0.02323, 0, -9.80665],
            [-0.396, -1.729, U0, 0],
            [0, -0.2772, -2.207, 0],
            [0, 0, 1, 0],
        ]
    )
    b = np.array([0, -17.01, -44.71, 0])
    # Eliminate w_dot from the pitching moment, including the control derivative.
    a[2] -= 0.0197 * a[1]
    b[2] -= 0.0197 * b[1]
    return a, b


def build(gain):
    from fenixspoon.dynamics import modes, transition

    a, b = plant()
    a[:, 2] += gain * b  # elevator = pilot + gain * q
    pairs = sorted(modes(a), key=lambda p: p.omega, reverse=True)
    assert len(pairs) == 2 and all(p.growth < 0 and p.omega > 0 for p in pairs)

    # Project pitch onto the invariant subspace of the fast conjugate pair.
    # This row also works during a pulse. The remainder is the slow component.
    poles, vectors = np.linalg.eig(a)
    fast = np.isclose(abs(poles.imag), pairs[0].omega)
    projector = vectors[:, fast] @ np.linalg.inv(vectors)[fast]
    np.testing.assert_allclose(projector.imag, 0, atol=1e-12)

    # Integrate height and a held input in the same step. Neither belongs in
    # the eigensystem of the four physical states.
    augmented = np.zeros((6, 6))
    augmented[:4, :4] = a
    augmented[:4, 5] = b
    augmented[4, :4] = [0, -1, 0, U0]
    return {
        "gain": gain,
        "modes": [{"growth": p.growth, "omega": p.omega} for p in pairs],
        "fastPitch": projector.real[3].tolist(),
        "step": transition(augmented, DT)[:5].tolist(),
    }


if __name__ == "__main__":
    data = {"speed": U0, "dt": DT, "cases": [build(gain) for gain in GAINS]}
    OUT.write_text(json.dumps(data, indent=2, allow_nan=False) + "\n")
