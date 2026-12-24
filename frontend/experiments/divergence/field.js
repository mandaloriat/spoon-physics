// Unit section. The panel equations are linear in the two free-stream components.
// Use the tangent of Cp at zero, exactly as for the pressure loads in the worker.
const colours = [
  [18, 71, 129],
  [67, 170, 168],
  [251, 247, 218],
  [246, 156, 78],
  [154, 41, 53],
];
const palette = Array.from({ length: 257 }, (_, i) => {
  const j = Math.min(3, Math.floor(i / 64)),
    t = i / 64 - j;
  return colours[j].map((x, k) => Math.round(x + (colours[j + 1][k] - x) * t));
});

export function flowView(canvas, flow, speed, q) {
  const {
    nx,
    nz,
    exterior,
    basis,
    nodes,
    bounds: [x0, z0, x1, z1],
  } = flow;
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  const grid = document.createElement('canvas');
  grid.width = nx;
  grid.height = nz;
  const gc = grid.getContext('2d');
  const pixels = gc.createImageData(nx, nz);
  const u = new Float64Array(nx * nz),
    v = new Float64Array(nx * nz),
    cp = new Float64Array(nx * nz);
  const at = (x, y) => Math.round(y) * nx + Math.round(x);
  const X = (x) => (w * (x + 0.5)) / nx,
    Y = (y) => (h * (y + 0.5)) / nz;
  const range = {
    cp: [-1, 1, 'Cₚ'],
    pressure: [-q, q, 'Pa'],
    speed: [0.5 * speed, 1.5 * speed, 'm/s'],
  };
  function draw(angle, mode) {
    const [lo, hi, unit] = range[mode];
    const a = (angle * Math.PI) / 180,
      ca = Math.cos(a),
      sa = Math.sin(a);
    for (let i = 0; i < exterior.length; i++) {
      const j = i * 4;
      if (!exterior[i]) continue;
      const ax = basis[j],
        az = basis[j + 1],
        bx = basis[j + 2],
        bz = basis[j + 3];
      u[i] = ca * ax + sa * bx;
      v[i] = ca * az + sa * bz;
      cp[i] = 1 - ax * ax - az * az - 2 * a * (ax * bx + az * bz);
      const value =
        mode === 'cp' ? cp[i] : mode === 'speed' ? speed * Math.hypot(u[i], v[i]) : q * cp[i];
      const colour =
        palette[
          hi === lo ? 128 : Math.max(0, Math.min(256, Math.round(((value - lo) * 256) / (hi - lo))))
        ];
      pixels.data[j] = colour[0];
      pixels.data[j + 1] = colour[1];
      pixels.data[j + 2] = colour[2];
      pixels.data[j + 3] = 255;
    }
    gc.putImageData(pixels, 0, 0);
    ctx.fillStyle = '#102e36';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(grid, 0, 0, w, h);
    // March from the upstream boundary using the local, instantaneous direction.
    // Stop at the mask. No inferred wake or interior vectors.
    ctx.strokeStyle = 'rgba(15,48,57,.48)';
    ctx.lineWidth = 1.6;
    if (speed > 0) {
      for (let start = 2; start < nz; start += 5) {
        let x = 0,
          y = start;
        ctx.beginPath();
        ctx.moveTo(X(x), Y(y));
        for (let k = 0; k < 2 * nx && x >= 0 && x < nx - 1 && y >= 0 && y < nz - 1; k++) {
          const i = at(x, y);
          if (!exterior[i] || u[i] < 1e-4) break;
          const dy = ((((-v[i] / u[i]) * (nz - 1)) / (z1 - z0)) * (x1 - x0)) / (nx - 1);
          const dx = 0.9 / Math.hypot(1, dy);
          x += dx;
          y += dx * dy;
          ctx.lineTo(X(x), Y(y));
          if (k % 48 === 17) {
            const a = Math.atan2(dy, 1);
            for (const d of [-0.42, 0.42]) {
              ctx.lineTo(X(x) - 9 * Math.cos(a + d), Y(y) - 9 * Math.sin(a + d));
              ctx.moveTo(X(x), Y(y));
            }
          }
        }
        ctx.stroke();
      }
    }
    ctx.beginPath();
    for (const [x, z] of nodes)
      ctx.lineTo(X(((nx - 1) * (x - x0)) / (x1 - x0)), Y(((nz - 1) * (z1 - z)) / (z1 - z0)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fcfcf7';
    ctx.lineWidth = 2;
    ctx.stroke();
    return { lo, hi, unit };
  }
  function sample(fx, fz) {
    const i = at(fx * (nx - 1), fz * (nz - 1));
    if (!exterior[i]) return null;
    return { cp: cp[i], dp: cp[i] * q, speed: speed * Math.hypot(u[i], v[i]) };
  }
  return { draw, sample };
}

export function timeline(canvas, series, frame) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const low = Math.min(...series),
    high = Math.max(...series);
  const X = (i) => (w * i) / (series.length - 1);
  const Y = (v) => h - 12 - ((h - 24) * (v - low)) / (high - low || 1);
  ctx.strokeStyle = '#1b696a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  series.forEach((v, i) => ctx.lineTo(X(i), Y(v)));
  ctx.stroke();
  ctx.fillStyle = '#aa3f1e';
  ctx.fillRect(X(frame) - 2, 0, 4, h);
  ctx.beginPath();
  ctx.arc(X(frame), Y(series[frame]), 7, 0, 2 * Math.PI);
  ctx.fill();
}
