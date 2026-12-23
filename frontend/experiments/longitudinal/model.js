// States and inputs use SI internally. Convert angles only at the UI boundary.
const DEG = 180 / Math.PI;
const dot = (a, b) => a.reduce((sum, c, i) => sum + c * b[i], 0);
export const windows = { short: 5, long: 80 };
export const columns = {
  time: 'time_s',
  pilot: 'pilot_deg',
  elevator: 'elevator_deg',
  speed: 'speed_m_s',
  height: 'height_change_m',
  alpha: 'alpha_change_deg',
  pitch: 'pitch_change_deg',
  gamma: 'path_angle_deg',
  q: 'pitch_rate_deg_s',
  fast: 'short_pitch_deg',
  slow: 'phugoid_pitch_deg',
};

export function validate(data) {
  const valid = (row, n) => Array.isArray(row) && row.length === n && row.every(Number.isFinite);
  if (
    data.speed !== 50 ||
    data.dt !== 0.02 ||
    data.cases.length !== 4 ||
    !data.cases.every(
      (c, i) =>
        c.gain === [0, 0.03, 0.06, 0.09][i] &&
        c.step.length === 5 &&
        c.step.every((r) => valid(r, 6)) &&
        valid(c.fastPitch, 4) &&
        c.modes.length === 2 &&
        c.modes.every((m) => valid([m.omega, m.growth], 2) && m.omega > 0 && m.growth < 0),
    )
  )
    throw new Error('Invalid flight model');
  return data;
}

export function simulate(data, { gain, command, duration, amplitude }) {
  const system = data.cases.find((c) => c.gain === gain);
  const end = Math.round(duration / data.dt);
  let state = [0, 0, 0, 0, 0, 0];
  const points = [];
  for (let i = 0; i <= Math.round(windows.long / data.dt); i++) {
    const [u, w, q, theta, height] = state;
    const sign =
      i < end ? (command === 'push' ? 1 : -1) : command === 'doublet' && i < 2 * end ? 1 : 0;
    state[5] = (sign * amplitude) / DEG;
    const fast = dot(system.fastPitch, state);
    points.push({
      time: i * data.dt,
      pilot: sign * amplitude,
      elevator: (state[5] + gain * q) * DEG,
      speed: data.speed + u,
      height,
      alpha: (w / data.speed) * DEG,
      pitch: theta * DEG,
      gamma: (theta - w / data.speed) * DEG,
      q: q * DEG,
      fast: fast * DEG,
      slow: (theta - fast) * DEG,
    });
    state = system.step.map((row) => dot(row, state));
  }
  if (!state.every(Number.isFinite)) throw new Error('Invalid trajectory');
  return points;
}

export function asCsv(points, { gain, command, duration, amplitude }) {
  const rows = [
    ['gain_s', 'command', 'leg_duration_s', 'amplitude_deg', ...Object.values(columns)],
  ];
  const keys = Object.keys(columns);
  for (const p of points) rows.push([gain, command, duration, amplitude, ...keys.map((k) => p[k])]);
  return rows.map((row) => row.join(',')).join('\r\n');
}
