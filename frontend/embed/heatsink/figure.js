import { language, num, t, translateDom } from '/shared/i18n.js';
import { trials, trialValue } from '/shared/trials.js';
import { paintTrial } from '/shared/diagrams.js';

const query = new URLSearchParams(location.search);
const theme = query.get('theme');
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
translateDom();

const fins = document.querySelector('#fins');
const canvas = document.querySelector('canvas');
const plot = document.querySelector('#curve');
const link = document.querySelector('footer a');
const message = document.querySelector('#status');
const legend = document.querySelector('#legend');
const limits = trials.heatsink;
fins.value = trialValue('heatsink') ?? limits.start;
const series = document.querySelector('#series');
series.hidden = query.get('curve') === '0';
const temperature = (v) => num(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' °C';

// Fixed axes across all twenty runs. No interpolation between discrete fin counts.
function curve(rows) {
  function mark(tag, attrs, label = '') {
    const node = document.createElementNS(plot.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.textContent = label;
    plot.append(node);
    return node;
  }
  const low = Math.floor(Math.min(...rows.map((r) => r.y)) / 20) * 20;
  const high = Math.ceil(Math.max(...rows.map((r) => r.y)) / 20) * 20;
  const x = (n) => 47 + ((n - limits.min) * 242) / (limits.max - limits.min);
  const y = (v) => 84 - ((v - low) * 72) / (high - low);
  for (const v of [low, (low + high) / 2, high]) {
    mark('line', { x1: 42, y1: y(v), x2: 295, y2: y(v) });
    mark('text', { x: 36, y: y(v) + 4, 'text-anchor': 'end' }, v + '°');
  }
  for (const n of [1, 5, 10, 15, 20])
    mark('text', { x: x(n), y: 104, 'text-anchor': 'middle' }, String(n));
  const points = rows.map((r) => mark('circle', { cx: x(r.x), cy: y(r.y), r: 3 }));
  const best = rows.reduce((a, b) => (a.y < b.y ? a : b));
  plot.setAttribute(
    'aria-label',
    t('embed.curveLabel', { count: best.x, temp: temperature(best.y) }),
  );
  return (selected) =>
    points.forEach((point, i) => {
      const hit = rows[i].x === selected;
      point.classList.toggle('selected', hit);
      point.setAttribute('r', hit ? 5.5 : 3);
    });
}

function updateLink() {
  link.search = new URLSearchParams({ lang: language, fins: fins.value });
}
updateLink();

async function load() {
  const res = await fetch('/assets/lessons.json', { credentials: 'omit' });
  if (!res.ok) throw new Error('Missing heat sink data');
  const { heatsink: rows } = await res.json();
  if (
    rows.length !== limits.max - limits.min + 1 ||
    !rows.every(
      (r, i) =>
        r.x === limits.min + i &&
        Number.isFinite(r.y) &&
        r.low < r.y &&
        atob(r.field).length === r.shape[0] * r.shape[1],
    )
  )
    throw new Error('Invalid heat sink data');
  const highlight = series.hidden ? null : curve(rows);
  function draw() {
    const row = rows[fins.valueAsNumber - limits.min];
    paintTrial('heatsink', canvas, row, null, legend);
    highlight?.(row.x);
    document.querySelector('b').textContent = row.x;
    document.querySelector('#peak').value = temperature(row.y);
    updateLink();
  }
  draw();
  fins.addEventListener('input', draw);
  message.hidden = true;
  document.querySelector('section').hidden = false;
}
load().catch(() => {
  message.textContent = t('embed.unavailable');
});
