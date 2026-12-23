import { num } from '/shared/i18n.js';

// Use identical axes for a run and its reference. Each chart returns only the
// cursor update, so playback never rebuilds a path.
export function plot(id, traces, end, seek, origin = 0) {
  const svg = document.getElementById(id);
  const readout = document.getElementById(id + 'Values');
  const stamps = [
    document.createElement('span'),
    ...traces.map(({ style }) => {
      const span = document.createElement('span');
      span.className = style;
      return span;
    }),
  ];
  readout.replaceChildren(...stamps);
  const label = document.getElementById(id + 'Label').textContent;
  svg.setAttribute('viewBox', '0 0 510 196');
  svg.setAttribute('aria-label', label);
  svg.replaceChildren();
  function add(tag, attrs, content = '') {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = content;
    svg.append(el);
    return el;
  }
  const x = (i) => 58 + (428 * i) / end;
  let lo = origin,
    hi = origin;
  for (const { data, key } of traces)
    for (let i = 0; i <= end; i++) {
      lo = Math.min(lo, data[i][key]);
      hi = Math.max(hi, data[i][key]);
    }
  const pad = Math.max((hi - lo) * 0.08, 0.0001);
  const y = (v) => 154 - (136 * (v - lo + pad)) / (hi - lo + 2 * pad);
  const tick = (v) => num(v, { maximumFractionDigits: Math.abs(v) < 0.1 ? 3 : 2 });
  for (const v of [origin, lo, hi].filter((v, i) => !i || Math.abs(y(v) - y(origin)) > 18)) {
    add('line', { x1: 58, x2: 486, y1: y(v), y2: y(v), class: v === origin ? 'base' : 'gridline' });
    add('text', { x: 51, y: y(v) + 5, 'text-anchor': 'end' }, tick(v));
  }
  const seconds = traces[0].data[end].time;
  const intervals = seconds === 5 ? 5 : seconds === 6 ? 6 : 4;
  for (let i = 0; i <= intervals; i++) {
    const at = x((i * end) / intervals);
    add(
      'text',
      { x: at, y: 181, 'text-anchor': 'middle' },
      tick((seconds * i) / intervals) + (i === intervals ? ' s' : ''),
    );
  }
  for (const { data, key, style, steps } of traces) {
    const path = [];
    // Keep every sample during the manoeuvre and short-period transient.
    for (let i = 0; i <= end; i++) {
      if (end > 1000 && i > 300 && i % 5 && i !== end) continue;
      const px = x(i).toFixed(2);
      if (steps && i > 0 && data[i][steps] !== data[i - 1][steps])
        path.push(px + ',' + y(data[i][key] - data[i][steps] + data[i - 1][steps]).toFixed(2));
      path.push(px + ',' + y(data[i][key]).toFixed(2));
    }
    add('polyline', { points: path.join(' '), class: style, fill: 'none' });
  }
  const cursor = add('line', { y1: 12, y2: 158, class: 'cursor' });
  const points = traces.map(({ style }) => add('circle', { r: 4.5, class: style }));
  svg.onclick = (e) => {
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    seek(Math.max(0, Math.min(end, Math.round(((pos.x - 58) * end) / 428))));
  };
  return (i) => {
    stamps[0].textContent = tick(traces[0].data[i].time) + ' s';
    cursor.setAttribute('x1', x(i));
    cursor.setAttribute('x2', x(i));
    points.forEach((point, j) => {
      const { key, data } = traces[j];
      stamps[j + 1].textContent = tick(data[i][key]);
      point.setAttribute('cx', x(i));
      point.setAttribute('cy', y(traces[j].data[i][traces[j].key]));
    });
  };
}
