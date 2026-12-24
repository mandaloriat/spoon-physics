"""Section flow basis, elastic gust increments and section resultants in SI."""

import numpy as np
from fenixspoon.beam import Cantilever, cosine_pulse, mass_modes

from .panel import inside, velocity_at

NX, NZ = 168, 80
RATE = 120
MODES = 6


def flow_basis(base, transverse):
    """Two orthogonal free streams span the linear panel velocity solution."""
    x = np.linspace(-0.25, 1.25, NX)
    z = np.linspace(0.36, -0.36, NZ)
    points = np.column_stack([a.ravel() for a in np.meshgrid(x, z)])
    nodes = base.geometry.nodes
    exterior = ~inside(points, nodes)
    samples = np.zeros((len(points), 4))
    for j, solution in enumerate((base, transverse)):
        samples[exterior, 2 * j : 2 * j + 2] = velocity_at(points[exterior], solution)
    return dict(
        nx=NX,
        nz=NZ,
        bounds=[x[0], z[-1], x[-1], z[0]],
        nodes=nodes.tolist(),
        exterior=exterior.astype(int).tolist(),
        basis=samples.round(6).ravel().tolist(),
    )


def _response(wing, p, q, chord, nodes, cn_slope, cm_slope):
    """Perturb a full static equilibrium. Use the three-quarter chord normal velocity."""
    b, wb = mass_modes(wing.kb, wing.mb, MODES)
    t, wt = mass_modes(wing.kt, wing.mt, MODES)
    hb, ht = wing.h @ b, wing.g @ t
    omega = np.r_[wb, wt]
    # The upper and lower blocks project distributed force and torque respectively.
    force = q * chord * cn_slope
    torque = q * chord**2 * cm_slope
    projection = wing.beam.weight * np.vstack((hb.T * force, ht.T * torque))
    # Mass-proportional damping within each family, 2% at the first dry mode.
    decay = np.repeat(0.04 * np.array([wb[0], wt[0]]), MODES)
    k = np.diag(omega**2)
    d = np.diag(decay)
    k[:, MODES:] -= projection @ ht
    d[:, :MODES] += projection @ hb / p.speed
    # Thin-airfoil rate and added-mass terms. h points up and twist is nose-up.
    # An external gust enters through the effective incidence only.
    a = 2 * p.axis - 1
    radius = chord / 2
    lever = (0.5 - a) * radius
    added = np.pi * (2 * q / p.speed**2) * radius**2
    d[:, MODES:] -= (projection * lever) @ ht / p.speed
    weights = added * wing.beam.weight
    d[:, MODES:] -= np.vstack((hb.T * weights, -ht.T * (weights * lever))) @ ht * p.speed
    cross = (hb.T * (weights * a * radius)) @ ht
    inertia = np.eye(2 * MODES) + np.block(
        [
            [(hb.T * weights) @ hb, cross],
            [cross.T, (ht.T * (weights * radius**2 * (1 / 8 + a * a))) @ ht],
        ]
    )
    k = np.linalg.solve(inertia, k)
    d = np.linalg.solve(inertia, d)
    excitation = np.linalg.solve(inertia, projection.sum(axis=1) * (p.gust / p.speed))
    poles = np.linalg.eigvals(np.block([[np.zeros_like(k), np.eye(len(k))], [-k, -d]]))
    if poles.real.max() >= 0:
        return None
    u, v, pulse = cosine_pulse(k, d, excitation, 1 / RATE, 2 * RATE, round(RATE * p.duration))
    gust = pulse * p.gust
    acceleration = pulse[:, None] * excitation - u @ k.T - v @ d.T
    reaction = acceleration + v * decay
    bend = u[:, :MODES] @ b.T
    rate = v[:, :MODES] @ b.T
    twist = u[:, MODES:] @ t.T
    pitch_rate = v[:, MODES:] @ t.T
    pitch = pitch_rate @ wing.g.T
    az, at = acceleration[:, :MODES] @ hb.T, acceleration[:, MODES:] @ ht.T
    effective = twist @ wing.g.T + (gust[:, None] - rate @ wing.h.T + pitch * lever) / p.speed
    extra_f = added * (p.speed * pitch - az - a * radius * at)
    extra_t = -added * (
        lever * p.speed * pitch + a * radius * az + radius**2 * (1 / 8 + a * a) * at
    )
    net_f = effective * force + extra_f - reaction[:, :MODES] @ (wing.inertia @ b).T
    net_t = effective * torque + extra_t - (reaction[:, MODES:] @ ht.T) * wing.polar

    def rooted(a):
        return np.pad(a, ((0, 0), (1, 0)))

    angles = rooted(twist)
    incidence = (
        angles
        + (gust[:, None] - rooted(rate[:, ::2]) + rooted(pitch_rate) * (0.75 - p.axis) * nodes)
        / p.speed
    )
    node_added = np.pi * (2 * q / p.speed**2) * (nodes / 2) ** 2
    node_extra = node_added * rooted(
        p.speed * pitch_rate
        - (acceleration[:, :MODES] @ b.T)[:, ::2]
        - a * (nodes[1:] / 2) * (acceleration[:, MODES:] @ t.T)
    )
    return gust, rooted(bend[:, ::2]), angles, incidence, net_f, net_t, [wb[0], wt[0]], node_extra


def history(beam, p, chord, q, solution, force, cn, cn_slope, cm_slope):
    """Nodal distributions, including the static frame at t=0. MPa for stresses."""
    c = chord(beam.nodes)
    ratio = c / p.chord
    mass = p.mass * ratio
    wing = Cantilever(beam, p.ei * ratio**3, mass, mass * (0.25 * c) ** 2)
    h0 = wing.static_bending(force)
    theta = np.r_[0.0, solution.state]
    moment = solution.loads / beam.weight
    frequencies = []
    response = (
        _response(wing, p, q, chord(beam.stations), c, cn_slope, cm_slope) if p.gust else None
    )
    if response is not None:
        gust, dh, dt, da, df, dm, frequencies, extra = response
        h = h0 + dh
        angles = theta + dt
        effective = theta + da
        shear, bending, torque = wing.cuts(force + df, moment + dm)
    else:
        extra = np.zeros_like(c)
        gust = np.zeros(1)
        h = h0[None, :]
        angles = effective = theta[None, :]
        shear, bending, torque = wing.cuts(force[None, :], moment[None, :])
    # Thin rectangular closed section, median dimensions. Geometry is an
    # equivalent stress recovery model independent of the effective rigidities.
    w, height, thickness = 0.30 * c, 0.08 * c, p.wall / 1000
    inertia = thickness * (w * height**2 / 2 + height**3 / 6)
    sigma = -bending * height / (2 * inertia) / 1e6
    tau = torque / (2 * w * height * thickness) / 1e6
    data = dict(
        deflection=h,
        twist=np.rad2deg(angles),
        incidence=p.alpha + np.rad2deg(effective),
        normal=q * c * (cn + cn_slope * effective) + extra,
        shear=shear,
        bending=bending,
        torque=torque,
        sigma=sigma,
        tau=tau,
    )
    if any(not np.isfinite(a).all() for a in data.values()):
        raise ArithmeticError("nonfinite wing response")
    return dict(
        dt=1 / RATE,
        gust=gust.round(7).tolist(),
        frequencies=(np.asarray(frequencies) / (2 * np.pi)).tolist(),
        **{name: a.round(8).tolist() for name, a in data.items()},
    )
