// Planar rigid body. Positive tilt is clockwise, x right, height up.
// Each motor pair delivers at most 10 N. The payload is a point at the centre.
export const G = 9.81;
export const MAX_PAIR = 10;
export const DT = 0.01;
export const START = 0.5;
export const END = 6;
const ARM = 0.16,
  INERTIA = 0.021,
  LAG = 0.045;
const DEG = 180 / Math.PI;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function trim({ payload, tilt }) {
  const mass = 1 + payload / 1000;
  const weight = mass * G;
  const required = weight / Math.cos(tilt / DEG);
  return { mass, weight, required, maxTilt: DEG * Math.acos(weight / (2 * MAX_PAIR)) };
}

// Preserve roll authority first, then fit collective into the remaining range.
// The rate and height loops use measured state, including the actual tilt.
function control(state, mode, mass, target) {
  const [, h, , vz, phi, rate] = state;
  const torque = INERTIA * (64 * (target - phi) - 14.4 * rate);
  const diff = clamp(torque / ARM, -MAX_PAIR, MAX_PAIR);
  const correction = mode === 'hold' ? -9 * h - 5.4 * vz : 0;
  const requested = (mass * (G + correction)) / (mode === 'fixed' ? 1 : Math.cos(phi));
  const total = clamp(requested, Math.abs(diff), 2 * MAX_PAIR - Math.abs(diff));
  return {
    left: (total + diff) / 2,
    right: (total - diff) / 2,
    limited: total !== requested || Math.abs(torque) > MAX_PAIR * ARM,
  };
}

function rhs(state, mode, mass, target, gust) {
  const [, , vx, vz, phi, rate, left, right] = state;
  const demand = control(state, mode, mass, target);
  return [
    vx,
    vz,
    ((left + right) * Math.sin(phi) - 0.25 * vx) / mass,
    ((left + right) * Math.cos(phi) - 0.25 * vz - gust) / mass - G,
    rate,
    (ARM * (left - right)) / INERTIA,
    (demand.left - left) / LAG,
    (demand.right - right) / LAG,
  ];
}

// All input edges lie on sample boundaries. Hold the external command and gust
// over one interval, recomputing the feedback and clipping at every RK stage.
function step(y, dt, f) {
  const shift = (k, h) => y.map((v, i) => v + h * k[i]);
  const a = f(y),
    b = f(shift(a, dt / 2)),
    c = f(shift(b, dt / 2)),
    d = f(shift(c, dt));
  return y.map((v, i) => v + (dt * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6);
}

export function simulate(options, subdivisions = 4) {
  const { tilt, duration, mode, gust } = options;
  const { mass, weight } = trim(options);
  let state = [0, 0, 0, 0, 0, 0, weight / 2, weight / 2];
  const points = [];
  for (let i = 0; i <= END / DT; i++) {
    const target = i >= START / DT && i < (START + duration) / DT ? tilt : 0;
    const down = i >= 1 / DT && i < 1.5 / DT ? gust : 0;
    const [x, h, vx, vz, phi, rate, left, right] = state;
    const demand = control(state, mode, mass, target / DEG);
    points.push({
      time: i * DT,
      x,
      h,
      vx,
      vz,
      target,
      tilt: phi * DEG,
      rate: rate * DEG,
      left,
      right,
      vertical: (left + right) * Math.cos(phi),
      load: weight + down,
      weight,
      down,
      limited: Number(demand.limited),
    });
    if (i === END / DT) break;
    const f = (s) => rhs(s, mode, mass, target / DEG, down);
    for (let n = 0; n < subdivisions; n++) state = step(state, DT / subdivisions, f);
  }
  return points;
}

export function metrics(points) {
  return {
    loss: Math.max(0, ...points.map((p) => -p.h)),
    error: Math.max(...points.map((p) => Math.abs(p.h))),
    limited: points.some((p) => p.limited),
  };
}

export function csv(points, options) {
  const fields = [
    'time',
    'x',
    'h',
    'vx',
    'vz',
    'target',
    'tilt',
    'rate',
    'left',
    'right',
    'vertical',
    'weight',
    'down',
    'limited',
  ];
  const header =
    'mode,payload_g,tilt_command_deg,duration_s,gust_N,time_s,x_m,height_change_m,vx_m_s,vz_m_s,target_deg,tilt_deg,roll_rate_deg_s,left_pair_N,right_pair_N,vertical_thrust_N,weight_N,down_force_N,limited';
  const params = [options.mode, options.payload, options.tilt, options.duration, options.gust];
  return [header, ...points.map((p) => [...params, ...fields.map((k) => p[k])].join(','))].join(
    '\r\n',
  );
}
