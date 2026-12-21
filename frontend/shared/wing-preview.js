import { integralCurves } from '/vendor/fenix-spoon/viewer/streamlines.js';
import { sampleClosedSpline } from '/vendor/fenix-spoon/geometry-2d/spline.js';
import { controlPoints } from '/experiments/airfoil/naca.js';
import { language, num, t } from './i18n.js';

import { loadBasis } from './wing-basis.js';

// Fixed scales across angles. A colour always denotes the same value.
const palettes = {
  speed: [
    [28, 18, 65],
    [53, 44, 124],
    [29, 82, 163],
    [12, 166, 193],
    [58, 232, 224],
    [247, 246, 168],
  ],
  pressure: [
    [33, 39, 125],
    [28, 116, 194],
    [51, 207, 223],
    [236, 237, 221],
    [240, 145, 82],
    [179, 45, 68],
  ],
};
function colour(stops, fraction) {
  const x = Math.max(0, Math.min(1, fraction)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  return stops[i].map((c, k) => c + (x - i) * (stops[i + 1][k] - c));
}

const profile = sampleClosedSpline(controlPoints({ m: 0.02, p: 0.4, t: 0.12 }), 16);

function draw(canvas, data, field) {
  const {
    bounds: [left, bottom, right, top],
    shape: [ny, nx],
    mask,
    vector_fields: { velocity },
  } = data;
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  const grid = document.createElement('canvas');
  grid.width = nx;
  grid.height = ny;
  const raster = grid.getContext('2d');
  const pixels = raster.createImageData(nx, ny);
  velocity.forEach(([vx, vy], i) => {
    const speed = Math.hypot(vx, vy);
    const cp = 1 - (speed / 40) ** 2;
    const value = field === 'speed' ? (speed - 20) / 50 : (cp + 1.5) / 2.5;
    const index = (ny - 1 - Math.floor(i / nx)) * nx + (i % nx);
    pixels.data.set([...colour(palettes[field], value), mask[i] ? 0 : 255], 4 * index);
  });
  raster.putImageData(pixels, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const dx = width / (nx - 1),
    dy = height / (ny - 1);
  ctx.drawImage(grid, -dx / 2, -dy / 2, width + dx, height + dy);

  const px = (x) => (width * (x - left)) / (right - left);
  const py = (y) => (height * (top - y)) / (top - bottom);
  const seeds = Array.from({ length: 33 }, (_, i) => [
    left,
    bottom + ((i + 0.5) * (top - bottom)) / 33,
  ]);
  const curves = integralCurves({ kind: 'grid2d', data }, 'velocity', {
    seeds,
    bothWays: false,
    minSeparation: 0.003,
    stepFraction: 1.35,
  });
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(227,254,255,.52)';
  ctx.beginPath();
  for (const { points } of curves) {
    points.forEach(([x, y], i) => (i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
  }
  ctx.stroke();
  // Small directional highlights along the actual integral curves.
  ctx.strokeStyle = '#f2ffff';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  curves.forEach(({ points }, i) => {
    for (let j = 1 + ((i * 11) % 26); j + 2 < points.length; j += 26) {
      ctx.moveTo(px(points[j][0]), py(points[j][1]));
      ctx.lineTo(px(points[j + 2][0]), py(points[j + 2][1]));
    }
  });
  ctx.stroke();
  ctx.beginPath();
  profile.forEach(([x, y], i) => (i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
  ctx.closePath();
  ctx.fillStyle = '#0b1019';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
}

async function start() {
  const atAngle = await loadBasis();
  const slider = document.getElementById('incidence');
  const canvas = document.getElementById('wind-tunnel');
  const open = document.getElementById('open-wing');
  const lift = document.getElementById('lift');
  const angleLabel = document.getElementById('angle');
  const legend = document.getElementById('legend');
  const buttons = document.querySelectorAll('[data-field]');
  let field = 'speed';
  let frame;
  function update() {
    const angle = slider.valueAsNumber;
    const result = atAngle(angle);
    const degrees = num(angle, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '°';
    angleLabel.textContent = degrees;
    slider.setAttribute('aria-valuetext', degrees);
    lift.textContent = num(Math.round(result.lift)) + ' N/m';
    draw(canvas, result.data, field);
  }
  function select(name) {
    field = name;
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.field === field));
    const [min, max] = field === 'speed' ? ['20', '70 m/s'] : [num(-1.5), '+1 Cₚ'];
    legend.firstElementChild.textContent = min;
    legend.lastElementChild.textContent = max;
    legend.querySelector('i').style.background =
      'linear-gradient(90deg, ' + palettes[field].map((c) => 'rgb(' + c + ')').join(',') + ')';
    canvas.setAttribute(
      'aria-label',
      field === 'speed' ? t('home.speedMap') : t('home.pressureMap'),
    );
    update();
  }
  function syncLink() {
    open.href = '/experiments/airfoil/?alpha=' + slider.valueAsNumber + '&lang=' + language;
  }
  syncLink();
  select(field);
  for (const button of buttons)
    button.addEventListener('click', () => select(button.dataset.field));
  slider.addEventListener('input', () => {
    syncLink();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  });
  document.getElementById('static-wing').hidden = true;
  document.getElementById('preview').hidden = false;
  document.getElementById('try-angle').hidden = false;
}

// The original field and a direct, usable link remain if the asset cannot load.
start().catch((error) => console.warn('Wing preview unavailable', error));
