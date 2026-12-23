import { num } from '/shared/i18n.js';

// All plots are in data coordinates. Moving the playhead updates only the marker.
export function chart(id, points, { symmetric = false, vertical = null, zero = false } = {}) {
  const svg = document.getElementById(id);
  svg.setAttribute('viewBox', '0 0 500 182');
  svg.setAttribute('aria-label', svg.previousElementSibling.textContent);
  svg.replaceChildren();
  function add(name, attrs, text = '') {
    const el = document.createElementNS(svg.namespaceURI, name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.textContent = text;
    svg.append(el);
    return el;
  }
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const left = Math.min(...xs),
    right = Math.max(...xs);
  const ymax = Math.max(...ys.map(Math.abs), 0.001);
  const low = symmetric ? -ymax : Math.min(...ys, 0),
    high = symmetric ? ymax : Math.max(...ys, 0.05);
  const x = (v) => 56 + (426 * (v - left)) / (right - left || 1);
  const y = (v) => 142 - (124 * (v - low)) / (high - low);
  const tick = (v) => num(v, { maximumFractionDigits: 2 });
  for (const v of [low, 0, high]) {
    add('line', { x1: 56, x2: 482, y1: y(v), y2: y(v), class: v === 0 ? 'axis' : 'grid' });
    if (v === 0 || Math.abs(y(v) - y(0)) > 14)
      add('text', { x: 49, y: y(v) + 4, 'text-anchor': 'end' }, tick(v));
  }
  if (zero) add('line', { x1: x(0), x2: x(0), y1: 18, y2: 142, class: 'axis' });
  for (let i = 0; i <= 4; i++) {
    const v = left + (i * (right - left)) / 4;
    add('text', { x: x(v), y: 168, 'text-anchor': 'middle' }, tick(v));
  }
  if (vertical !== null)
    add('line', { x1: x(vertical), x2: x(vertical), y1: 12, y2: 146, class: 'threshold' });
  add('polyline', { points: points.map(([a, b]) => x(a) + ',' + y(b)).join(' '), class: 'series' });
  const marker = add('circle', { r: 5.5, class: 'marker' });
  return (a, b) => {
    marker.setAttribute('cx', x(a));
    marker.setAttribute('cy', y(b));
  };
}
