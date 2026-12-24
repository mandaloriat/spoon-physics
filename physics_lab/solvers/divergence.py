"""Static strip/beam coupling. A panel calculation supplies the load Jacobian."""

import json
from importlib.util import find_spec

import numpy as np
from fenixspoon.geometry import Domain2D
from fenixspoon.series import Series1DData, SeriesAxis, SeriesTrace
from fenixspoon.solvers.base import (
    ArtifactSpec,
    MetricSpec,
    ProgressEvent,
    Solver,
    SolverContext,
    SolverResult,
)
from fenixspoon.solvers.registry import register
from fenixspoon.torsion import TorsionBeam
from pydantic import BaseModel, Field, model_validator

from .airfoil_geometry import read_profile, resample
from .panel import solve_sweep
from .wing_fields import NX, NZ, flow_basis, history

# A broken DOLFINx installation must fail visibly, never switch after a failed solve.
BACKEND = "dolfinx" if find_spec("dolfinx") else "numpy"
PANELS = 160
DENSITY = 1.225


def section_law(points, axis):
    """Cp at zero and its derivative per radian, normal and nose-up moment weights."""
    outline = np.asarray(points, dtype=float)
    profile = read_profile(np.vstack((outline, outline[0])))
    nodes = resample(profile, PANELS) / profile.chord
    step = 1e-4
    low, base, high, side = solve_sweep(nodes, 1.0, [-step, 0.0, step, np.pi / 2])
    g = base.geometry
    # Pressure acts inwards. Clockwise moment is nose-up for x pointing aft.
    fx, fy = (-g.normal * g.length[:, None]).T
    x, y = g.control.T
    moment = y * fx - (x - axis) * fy
    return x, base.cp, (high.cp - low.cp) / (2 * step), fy, moment, base, side


def metric(name, unit, description):
    return MetricSpec(name=name, unit=unit, description=description)


@register
class Divergence(Solver):
    name = "lab.divergence"
    title = "Static torsional divergence of a cantilever wing"
    description = (
        "Hess–Smith pressures linearised at zero incidence and a distributed P1 torsion beam. "
        "Optional quasi-steady gust. Independent strips, small angles. No stall or flutter."
    )
    physics = "static-aeroelasticity"
    availability = "fenicsx" if BACKEND == "dolfinx" else "mock"
    requires = ["numpy", "dolfinx"] if BACKEND == "dolfinx" else ["numpy"]
    version = f"2-{BACKEND}"
    deterministic = True
    artifacts = [
        ArtifactSpec(
            name="wing.json",
            content_type="application/json",
            when="fields",
            description="Panel velocity basis and stable section histories, SI, degrees and MPa.",
        )
    ]
    metrics = [
        metric("q", "Pa", "Dynamic pressure"),
        metric("critical_q", "Pa", "First positive critical pressure, if present"),
        metric("critical_speed", "m/s", "First positive static divergence speed, if present"),
        metric("tip", "deg", "Free-end twist on the stable branch"),
        metric("bending", "N m", "Root bending moment from the distributed normal force"),
        metric("torque", "N m", "Total nose-up torque on this semi-wing"),
        metric("rigid_bending", "N m", "Root bending moment with twist suppressed"),
        metric("moment_slope", "1/rad", "Nose-up moment coefficient derivative per radian"),
        metric("relative_error", "1", "Relative pressure error vs uniform continuous beam"),
    ]

    class Params(BaseModel):
        span: float = Field(4, ge=2, le=9, description="Semi-span [m]")
        chord: float = Field(1, ge=0.4, le=1.5, description="Root chord [m]")
        taper: float = Field(1, ge=0.3, le=1, description="Tip/root chord")
        axis: float = Field(0.38, ge=0.1, le=0.55, description="Elastic axis x/c from nose")
        gj: float = Field(12000, ge=2000, le=60000, description="Root GJ [N m²]")
        stiffness_ratio: float = Field(1, ge=0.1, le=1, description="Tip/root GJ")
        alpha: float = Field(2, ge=-6, le=6, description="Rigid incidence [deg]")
        speed: float = Field(40, ge=0, le=100, description="Free stream [m/s]")
        elements: int = Field(48, ge=8, le=128, description="P1 torsion elements")

        fields: bool = Field(False, description="Save flow and structural fields to wing.json")
        ei: float = Field(150000, ge=30000, le=600000, description="Root bending EI [N m²]")
        mass: float = Field(6, ge=2, le=20, description="Root mass per length [kg/m]")
        wall: float = Field(1.5, ge=0.5, le=3, description="Reference box wall [mm]")
        gust: float = Field(0, ge=-3, le=3, description="Peak vertical gust [m/s], zero for static")
        duration: float = Field(0.4, ge=0.2, le=1, description="Pulse duration [s]")

        @model_validator(mode="after")
        def gust_conditions(self):
            if self.gust and (not self.fields or self.speed < 10):
                raise ValueError("a gust needs fields and at least 10 m/s")
            return self

    @classmethod
    def estimate_cells(cls, geometry: Domain2D, params: "Divergence.Params") -> int:
        return PANELS + params.elements + (NX * NZ if params.fields else 0)

    def solve(
        self, geometry: Domain2D, params: "Divergence.Params", ctx: SolverContext
    ) -> SolverResult:
        p = params
        ctx.progress(ProgressEvent(iteration=0, total=3))
        x, cp0, dc, normal, moment, base, side = section_law(geometry.obstacle.points, p.axis)
        cp = cp0 + np.deg2rad(p.alpha) * dc
        cm, slope = float(moment @ cp), float(moment @ dc)
        cn, cn_slope = float(normal @ cp), float(normal @ dc)
        ctx.check_cancelled()
        ctx.progress(ProgressEvent(iteration=1, total=3))
        gj = np.linspace(p.gj, p.gj * p.stiffness_ratio, p.elements + 1)
        beam = TorsionBeam(p.span, gj, backend=BACKEND)

        def chord(y):
            return p.chord * (1 + (p.taper - 1) * y / p.span)

        c = chord(beam.stations)
        study = beam.feedback(cm * c**2, slope * c**2)
        q = DENSITY * p.speed**2 / 2
        metrics = dict(q=q, moment_slope=slope)
        metrics["rigid_bending"] = float(q * cn * beam.weight * (beam.stations @ c))
        if study.critical is not None:
            metrics.update(
                critical_q=study.critical,
                critical_speed=float(np.sqrt(2 * study.critical / DENSITY)),
            )
            if p.taper == 1 and p.stiffness_ratio == 1:
                exact = (np.pi / (2 * p.span)) ** 2 * p.gj / (slope * p.chord**2)
                metrics["relative_error"] = float(study.critical / exact - 1)

        ctx.check_cancelled()
        ctx.progress(ProgressEvent(iteration=2, total=3))
        traces = []

        def trace(name, unit, values, axis=None):
            traces.append(SeriesTrace(name=name, unit=unit, values=values.tolist(), x=axis))

        trace("chord", "m", chord(beam.nodes))
        trace("rigid", "N/m", q * chord(beam.nodes) * cn)
        surface = SeriesAxis(name="x/c", unit="1", values=x.tolist())
        trace("cp_rigid", "1", cp, surface)
        trace("cp_slope", "1/rad", dc, surface)
        warnings = []
        residual = None
        frames = None
        if study.critical is not None and q >= study.critical:
            warnings.append("No stable static branch at this speed. Only rigid loads shown.")
        else:
            solution = study.solve(q)
            residual = solution.residual
            theta = np.r_[0.0, solution.state]
            if residual > 1e-7:
                raise ArithmeticError("ill-conditioned coupled equilibrium")
            force = q * c * (cn + cn_slope * (beam.system.h @ solution.state))
            metrics.update(
                tip=float(np.rad2deg(theta[-1])),
                bending=float(beam.weight * (beam.stations @ force)),
                torque=float(solution.loads.sum()),
            )
            trace("twist", "deg", np.rad2deg(theta))
            trace("elastic", "N/m", q * chord(beam.nodes) * (cn + cn_slope * theta))
            if np.max(np.abs(p.alpha + np.rad2deg(theta))) > 8:
                warnings.append("Local incidence exceeds the 8 degree small-angle guide.")
            if p.fields:
                frames = history(beam, p, chord, q, solution, force, cn, cn_slope, slope)
                if p.gust and not frames["frequencies"]:
                    warnings.append("Unstable reduced dynamics. Only static equilibrium available.")
                if np.max(np.abs(frames["deflection"])) > 0.1 * p.span:
                    warnings.append("Deflection exceeds 10% of the semi-span.")
                if np.max(np.abs(frames["incidence"])) > 8 and not any(
                    "incidence" in w for w in warnings
                ):
                    warnings.append("Local incidence exceeds the 8 degree small-angle guide.")
        if p.fields:
            ctx.check_cancelled()
            report = dict(flow=flow_basis(base, side), frames=frames)
            ctx.artifact("wing.json", "application/json").write_text(
                json.dumps(report, allow_nan=False, separators=(",", ":")), encoding="utf-8"
            )
        data = Series1DData(
            name="semi_wing",
            x=SeriesAxis(name="span", unit="m", values=beam.nodes.tolist()),
            traces=traces,
        )
        ctx.progress(ProgressEvent(iteration=3, total=3))
        return SolverResult(
            kind="series1d",
            data=data.model_dump(),
            metrics=metrics,
            warnings=warnings,
            residual=residual,
            stats={
                "cells": float(self.estimate_cells(geometry, p)),
                "dofs": float(p.elements),
                "dolfinx": float(BACKEND == "dolfinx"),
            },
        )
