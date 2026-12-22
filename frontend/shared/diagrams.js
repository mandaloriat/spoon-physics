import { num, t } from './i18n.js';

function line(ctx, colour, width, ...points) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

function bridge(ctx, row, members) {
  // 55 pixels per metre. Draw the elastic displacement at 15 times its scale.
  const points = row.movement.map((_, i) => [
    90 + 165 * (i < 9 ? i : i - 8.5),
    425 - (i < 9 ? 0 : 55 * row.x),
  ]);
  const displaced = points.map(([x, y], i) => [
    x + 825 * row.movement[i][0],
    y - 825 * row.movement[i][1],
  ]);
  const ink = '#1c3440';
  ctx.fillStyle = '#efece2';
  ctx.fillRect(0, 0, 1500, 600);
  ctx.setLineDash([12, 10]);
  for (const [a, b] of members) line(ctx, '#72868f', 4, points[a], points[b]);
  ctx.setLineDash([]);
  members.forEach(([a, b], i) =>
    line(ctx, row.forces[i] > 0 ? '#006ba0' : '#b5441f', 10, displaced[a], displaced[b]),
  );
  ctx.fillStyle = ink;
  for (const [x, y] of displaced) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, 2 * Math.PI);
    ctx.fill();
  }
  for (const i of [0, 8]) {
    const [x, y] = displaced[i];
    line(ctx, ink, 5, [x - 26, y + 36], [x, y], [x + 26, y + 36], [x - 26, y + 36]);
    line(ctx, ink, 4, [x - 43, y + 48], [x + 43, y + 48]);
  }
  ctx.textAlign = 'center';
  ctx.font = '30px sans-serif';
  ctx.fillStyle = '#006ba0';
  ctx.fillText(t('desk.truss.tension'), 590, 553);
  ctx.fillStyle = '#b5441f';
  ctx.fillText(t('desk.truss.compression'), 910, 553);
}

function heat(ctx, row, legend) {
  const [ny, nx] = row.shape;
  const pixels = atob(row.field);
  ctx.fillStyle = '#201f2a';
  ctx.fillRect(0, 0, 1500, 600);
  const w = 1040 / nx,
    h = 520 / ny;
  for (let i = 0; i < pixels.length; i++) {
    const v = pixels.charCodeAt(i);
    if (!v) continue;
    const c = (v - 1) / 254;
    ctx.fillStyle = 'rgb(' + (172 + 83 * c) + ',' + (39 + 187 * c) + ',' + (52 + 74 * c) + ')';
    ctx.fillRect(230 + (i % nx) * w, 40 + (ny - 1 - Math.floor(i / nx)) * h, w + 0.6, h + 0.6);
  }
  legend.firstElementChild.textContent = num(row.low, { maximumFractionDigits: 1 });
  legend.lastElementChild.textContent = num(row.y, { maximumFractionDigits: 1 }) + ' °C';
  legend.querySelector('i').style.background = 'linear-gradient(90deg, #ac2734, #ffe27e)';
}

function gap(ctx, row) {
  ctx.fillStyle = '#e7efef';
  ctx.fillRect(0, 0, 1500, 600);
  const y = 435 - row.x * 1.1;
  ctx.fillStyle = '#b45330';
  ctx.beginPath();
  ctx.moveTo(420, y);
  ctx.lineTo(420, y - 108);
  ctx.lineTo(535, y - 184);
  ctx.lineTo(825, y - 184);
  ctx.lineTo(940, y - 108);
  ctx.lineTo(940, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '35px sans-serif';
  ctx.fillText(t('desk.sensor.electrode'), 680, y - 77);
  ctx.fillStyle = '#173e50';
  ctx.fillRect(110, 435, 1280, 84);
  ctx.fillStyle = '#fff';
  ctx.fillText(t('desk.sensor.mirror'), 680, 490);
  const ink = '#183c50';
  line(ctx, ink, 3, [955, y], [1110, y]);
  line(ctx, ink, 4, [1070, y], [1070, 435]);
  for (const [tip, d] of [
    [y, 1],
    [435, -1],
  ])
    line(ctx, ink, 4, [1056, tip + 17 * d], [1070, tip], [1084, tip + 17 * d]);
  ctx.fillStyle = ink;
  ctx.fillText(num(row.x) + ' µm', 1210, (y + 435) / 2 + 12);
}

export function paintTrial(name, canvas, row, members, legend) {
  const ctx = canvas.getContext('2d');
  ctx.save();
  canvas.setAttribute('aria-label', t(`desk.${name}.map`));
  if (name === 'truss') bridge(ctx, row, members);
  if (name === 'heatsink') heat(ctx, row, legend);
  if (name === 'sensor') gap(ctx, row);
  ctx.restore();
}
