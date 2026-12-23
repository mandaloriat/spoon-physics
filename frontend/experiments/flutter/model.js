// The solver runs when the tables are built. Playback starts from a fresh state
// and advances by exp(A dt), never by interpolating between airspeeds.
export function readAtlas(buffer) {
  const view = new DataView(buffer);
  let offset = 0;
  function read() {
    const value = view.getFloat64(offset, true);
    offset += 8;
    if (!Number.isFinite(value)) throw new Error('Invalid flutter data');
    return value;
  }
  const [version, dt, b, omega, count, speeds] = Array.from({ length: 6 }, read);
  if (
    version !== 1 ||
    count !== 9 ||
    speeds !== 46 ||
    dt !== 1 / 120 ||
    b <= 0 ||
    omega <= 0 ||
    view.byteLength !== 8 * (6 + count * (2 + (speeds + 1) * 41))
  )
    throw new Error('Unknown flutter table');
  function sample() {
    const u = read();
    const poles = Array.from({ length: 2 }, () => ({ growth: read(), omega: read() }));
    const step = Array.from({ length: 36 }, read);
    return { u, poles, step };
  }
  const cases = Array.from({ length: count }, () => {
    const k = read(),
      z = read();
    const rows = Array.from({ length: speeds }, sample);
    const critical = sample();
    if (rows.some((r, i) => r.u !== 5 + i) || Math.abs(critical.poles[0].growth) > 1e-6)
      throw new Error('Invalid sweep');
    return { k, z, rows, critical };
  });
  return { dt, b, omega, cases };
}

export function simulate(atlas, row, angle) {
  let state = [0, (angle * Math.PI) / 180, 0, 0, 0, 0];
  const samples = [];
  for (let i = 0; i <= Math.round(6 / atlas.dt); i++) {
    const h = state[0] * atlas.b * 1000;
    const alpha = (state[1] * 180) / Math.PI;
    const rate = (state[3] * atlas.omega * 180) / Math.PI;
    if (!state.every(Number.isFinite)) throw new Error('Invalid response');
    if (Math.abs(alpha) > 8 || Math.abs(state[0]) > 0.15) return { samples, limited: true };
    samples.push({ time: i * atlas.dt, h, alpha, rate });
    state = state.map((_, j) => state.reduce((v, s, k) => v + row.step[6 * j + k] * s, 0));
  }
  return { samples, limited: false };
}
