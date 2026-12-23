"""Generate one-step maps and the modal spectrum for the flutter lab.

The model is linear about zero incidence. Time and velocities in the API are SI.
The equations inside section() use tau = omega_ref t and plunge in semichords.
See docs/flutter.md for signs, scaling, limits and reproduction instructions.
"""

from pathlib import Path

import numpy as np

B = 0.5
OMEGA = 40.0
DT = 1 / 120
SPEEDS = range(5, 51)
OUT = Path(__file__).resolve().parents[1] / "frontend/experiments/flutter/atlas.bin"


def section(speed, stiffness=1.0, damping=0.0):
    """State [h/b, pitch, (h/b)', pitch', lag1, lag2]. Down and nose up positive."""
    mu, r2, sigma = 20.0, 0.24, 0.4
    a, e = -0.2, -0.1  # from midchord, positive aft
    v = speed / (B * OMEGA)
    h, alpha, dh, q, z1, z2 = np.eye(6)
    w = dh + v * alpha + (0.5 - a) * q
    # Jones approximation to Wagner's function. Circulatory lift in units of
    # pi rho b^3 omega_ref^2. Acceleration terms move to the left-hand side.
    lift = 2 * v * (0.5 * w + z1 + z2)
    structural = mu * np.array([[1, e - a], [e - a, r2]])
    added = np.array([[1, -a], [-a, 1 / 8 + a * a]])
    plunge = -mu * (sigma**2 * h + 2 * damping * sigma * dh) - v * q - lift
    pitch = (
        -mu * r2 * (stiffness * alpha + 2 * damping * stiffness**0.5 * q)
        + (a + 0.5) * lift
        - (0.5 - a) * v * q
    )
    acc = np.linalg.solve(structural + added, np.stack([plunge, pitch]))
    return OMEGA * np.vstack(
        [dh, q, acc, 0.0455 * v * (0.165 * w - z1), 0.3 * v * (0.335 * w - z2)]
    )


def generate():
    from fenixspoon.dynamics import first_instability, integrate, modes, transition

    cases = []
    for stiffness in [0.8, 1.0, 1.2]:
        for damping in [0.0, 0.01, 0.02]:

            def system(u, k=stiffness, z=damping):
                return section(u, k, z)

            hit = first_instability(system, SPEEDS)
            assert hit is not None and hit.mode.omega > 0
            print(stiffness, damping, hit.parameter, hit.mode.frequency)
            rows = []
            for u in [*SPEEDS, hit.parameter]:
                a = system(u)
                step = transition(a, DT)
                pairs = [p for p in modes(a) if p.omega > 0]
                assert len(pairs) == 2, (stiffness, damping, u, pairs)
                assert all(p.growth < 0 for p in modes(a) if p.omega == 0)
                rows.append(
                    dict(
                        u=u,
                        poles=[[m.growth, m.omega] for m in pairs],
                        step=step.round(14).tolist(),
                    )
                )
            # Compare a critical response with direct RK4, independently of exp(A dt).
            y0 = np.array([0.02, 0.01, 0, 0, 0, 0])
            rk = integrate(lambda t, x, mat=a: mat @ x, y0, [0, 1], max_step=DT / 10)
            np.testing.assert_allclose(np.linalg.matrix_power(step, 120) @ y0, rk[-1], atol=2e-8)
            cases.append(dict(k=stiffness, z=damping, critical=rows.pop(), samples=rows))
    return dict(dt=DT, b=B, omega=OMEGA, cases=cases)


def encode(atlas):
    # Little-endian doubles. Each case ends with one off-grid neutral sample.
    data = [1, atlas["dt"], atlas["b"], atlas["omega"], len(atlas["cases"]), len(SPEEDS)]
    for case in atlas["cases"]:
        data.extend([case["k"], case["z"]])
        for row in [*case["samples"], case["critical"]]:
            data.append(row["u"])
            data.extend(np.ravel(row["poles"]))
            data.extend(np.ravel(row["step"]))
    return np.array(data, dtype="<f8").tobytes()


if __name__ == "__main__":
    OUT.write_bytes(encode(generate()))
