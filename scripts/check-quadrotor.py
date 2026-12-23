"""Cross-check browser trajectories using Fenix Spoon and collective/moment states.

Run with a checkout containing fenixspoon.dynamics, as in docs/quadrotor.md.
The site and its normal CI do not import the optional reference integrator.
"""

import json
import math
import subprocess
from pathlib import Path

import numpy as np
from fenixspoon.dynamics import integrate

LAB = Path(__file__).resolve().parents[1] / "frontend/experiments/quadrotor"


def reference(mode, payload, tilt, duration, gust):
    # Use total thrust and roll moment instead of individual motor states.
    mass = 1 + payload / 1000
    weight = 9.81 * mass
    state = np.array([0, 0, 0, 0, 0, 0, weight, 0])
    rows = [state]
    edges = sorted({0, 50, 100, 150, 50 + round(100 * duration), 600})
    for start, stop in zip(edges[:-1], edges[1:], strict=True):
        target = math.radians(tilt) if 50 <= start < 50 + 100 * duration else 0
        down = gust if 100 <= start < 150 else 0

        def rhs(t, y, angle=target, force=down):
            _, h, vx, vz, phi, rate, thrust, moment = y
            desired_m = 0.021 * (64 * (angle - phi) - 14.4 * rate)
            desired_m = min(1.6, max(-1.6, desired_m))
            reserve = abs(desired_m) / 0.16
            lift = weight - (mass * (9 * h + 5.4 * vz) if mode == "hold" else 0)
            demand = lift / math.cos(phi) if mode != "fixed" else lift
            desired_t = min(20 - reserve, max(reserve, demand))
            return [
                vx,
                vz,
                (thrust * math.sin(phi) - 0.25 * vx) / mass,
                (thrust * math.cos(phi) - weight - force - 0.25 * vz) / mass,
                rate,
                moment / 0.021,
                (desired_t - thrust) / 0.045,
                (desired_m - moment) / 0.045,
            ]

        segment = integrate(rhs, state, np.arange(start, stop + 1) / 100, max_step=0.001)
        rows.extend(segment[1:])
        state = segment[-1]
    return np.asarray(rows)


def check(settings):
    js = """
      import {simulate} from './model.js';
      const params=JSON.parse(process.argv[1]);
      console.log(JSON.stringify(simulate(params).map(p=>[
        p.x,p.h,p.vx,p.vz,p.tilt*Math.PI/180,p.rate*Math.PI/180,
        p.left+p.right,0.16*(p.left-p.right)
      ])));
    """
    browser = np.array(
        json.loads(
            subprocess.check_output(
                ["node", "--input-type=module", "-e", js, json.dumps(settings)], cwd=LAB
            )
        )
    )
    error = np.abs(browser - reference(**settings)).max(axis=0)
    print(settings, error)
    assert np.all(error < [0.001, 0.001, 0.001, 0.001, 1e-5, 1e-4, 0.002, 1e-4])


if __name__ == "__main__":
    for strategy in ["fixed", "cosine", "hold"]:
        for payload, tilt, duration, gust in [(0, 25, 1.5, 0), (200, 20, 2, 2), (800, 40, 1.5, 0)]:
            check(dict(mode=strategy, payload=payload, tilt=tilt, duration=duration, gust=gust))
