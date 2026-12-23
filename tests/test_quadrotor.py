"""Numerical and physical checks on the actual browser integrator."""

import json
import subprocess
from pathlib import Path

import numpy as np
import pytest

LAB = Path(__file__).resolve().parents[1] / "frontend/experiments/quadrotor"


def run_js(source):
    imports = "import {simulate, metrics, trim} from './model.js';"
    return json.loads(
        subprocess.check_output(["node", "--input-type=module", "-e", imports + source], cwd=LAB)
    )


def test_hover_and_downward_disturbance():
    # At zero bank and fixed collective the vertical motion under a pulse
    # has a closed form, including drag. At zero force every state stays put.
    cases = run_js("""
        const base={tilt:0,payload:400,duration:1.5,mode:'fixed'};
        console.log(JSON.stringify([0,2].map(gust=>simulate({...base,gust}))));
    """)
    t = np.arange(601) / 100

    def unit_step(start):
        elapsed = np.maximum(t - start, 0)
        tau = 1.4 / 0.25
        return (elapsed + tau * np.expm1(-elapsed / tau)) / 0.25

    for force, points in zip([0, 2], cases, strict=True):
        assert len(points) == 601
        expected = -force * (unit_step(1) - unit_step(1.5))
        np.testing.assert_allclose([p["h"] for p in points], expected, atol=1e-10, rtol=0)
        assert all(p["tilt"] == 0 and p["x"] == 0 for p in points)


def test_roll_and_actuator_limits():
    data = run_js("""
      const config={tilt:40,payload:800,gust:0,duration:1.5,mode:'hold'};
      const run=simulate(config);
      const fine=simulate(config,8);
      const errors=['x','h','tilt','left','right'].map(k=>
        Math.max(...run.map((p,i)=>Math.abs(p[k]-fine[i][k]))));
      console.log(JSON.stringify({trim:trim(config),report:metrics(run),run,errors}));
    """)
    assert data["trim"]["maxTilt"] == pytest.approx(28.00581, abs=1e-5)
    assert data["trim"]["required"] > 20
    assert data["report"]["limited"] and data["report"]["loss"] > 2
    assert max(data["errors"]) < 0.0003
    points = data["run"]
    assert points[51]["left"] > points[51]["right"]
    assert points[201]["left"] < points[201]["right"]
    assert abs(points[-1]["tilt"]) < 1e-6
    for p in points:
        assert 0 <= p["left"] <= 10 and 0 <= p["right"] <= 10
        assert p["vertical"] == pytest.approx(
            (p["left"] + p["right"]) * np.cos(np.radians(p["tilt"]))
        )


def test_hold_rejects_a_disturbance_that_feedforward_cannot():
    trials = run_js("""
      const options={tilt:20,payload:200,gust:2,duration:2};
      console.log(JSON.stringify(['fixed','cosine','hold'].map(mode=>{
        const run=simulate({...options,mode});
        return {...metrics(run),final:run.at(-1).h,roll:run[175].tilt};
      })));
    """)
    fixed, compensated, hold = trials
    assert fixed["error"] > compensated["error"] > 2
    assert hold["error"] < 0.2 and abs(hold["final"]) < 1e-4
    assert fixed["roll"] == pytest.approx(hold["roll"], abs=1e-9)
