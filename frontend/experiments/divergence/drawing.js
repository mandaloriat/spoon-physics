import { outline } from '../airfoil/naca.js';
import { num } from '/shared/i18n.js';

function add(svg, tag, attrs, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text != null) node.textContent = text;
  svg.append(node);
}
function line(svg, points, stroke, width = 1, dash = '', fill = 'none') {
  add(svg, 'polyline', {
    points: points.map((p) => p.join(',')).join(' '),
    fill,
    stroke,
    'stroke-width': width,
    'stroke-dasharray': dash,
    'stroke-linejoin': 'round',
  });
}

// Oblique view, with the unswept elastic axis fixed. Only the twist is magnified.
export function wing(svg, p, profile, angles, index, motion) {
  svg.replaceChildren();
  const section = outline(profile, 36);
  const max = motion?.maxAngle ?? 0;
  const gain = max ? Math.min(6, 15 / max) : 1;
  const size = Math.min(610 / (p.span + p.chord * 0.72), 204 / (0.18 * p.span + 1.24 * p.chord));
  const centre = 0.5 - p.axis;
  const flex = motion ? Math.min(1, 48 / (size * motion.maxFlex || 1)) : 1;
  function point(i, x, z, reference = false) {
    const t = i / p.elements;
    const chord = p.chord * (1 + (p.taper - 1) * t);
    const angle = ((p.alpha + (reference ? 0 : (angles?.[i] ?? 0) * gain)) * Math.PI) / 180;
    const aft = chord * ((x - p.axis) * Math.cos(angle) + z * Math.sin(angle));
    const up = chord * (z * Math.cos(angle) - (x - p.axis) * Math.sin(angle));
    return [
      340 + size * ((t - 0.5) * p.span + 0.65 * (aft - centre * p.chord)),
      158 -
        (reference ? 0 : (motion?.deflection[i] ?? 0) * size * flex) +
        size * ((0.5 - t) * p.span * 0.18 + 0.73 * (aft - centre * p.chord) - up),
    ];
  }
  for (let i = 0; i < 11; i++)
    line(
      svg,
      [
        [18, 90 + i * 19],
        [657, -25 + i * 19],
      ],
      '#19414a',
    );
  const ids = Array.from({ length: p.elements + 1 }, (_, i) => i);
  const spine = ids.map((i) => point(i, p.axis, 0));
  const rib = (i, ref = false) => section.map(([x, z]) => point(i, x, z, ref));
  const skin = ids.map((i) => point(i, 0, 0)).concat(ids.map((i) => point(i, 1, 0)).reverse());
  line(svg, [...skin, skin[0]], '#89c1be', 1, '', '#20515c');
  for (let i = p.elements; i >= 0; i -= Math.ceil(p.elements / 16)) line(svg, rib(i), '#589392', 1);
  for (const x of [0, 0.12, 0.5, 0.83, 1]) {
    const z = section
      .slice(36)
      .reduce(
        (best, pair) => (Math.abs(pair[0] - x) < Math.abs(best[0] - x) ? pair : best),
        [2, 0],
      )[1];
    line(
      svg,
      ids.map((i) => point(i, x, Math.abs(z))),
      '#a6d9d2',
      x === 0 || x === 1 ? 1.8 : 0.7,
    );
  }
  if (motion) {
    line(
      svg,
      ids.map((i) => point(i, 1, 0, true)),
      '#ffffff',
      1.8,
      '6 4',
    );
  }
  line(svg, rib(0), '#d0eee4', 1.8, '', '#12353e');
  line(svg, spine, '#ffb46e', 2.2, '7 4');
  if (angles) {
    line(svg, rib(index, true), '#e1efec', 1.7, '4 4');
    line(svg, rib(index), '#ffb46e', 2.8);
    add(svg, 'circle', { cx: spine[index][0], cy: spine[index][1], r: 4, fill: '#ffb46e' });
  }
  // Side elevation of the active section, about the same elastic axis.
  const inset = (deg) => {
    const a = (deg * Math.PI) / 180;
    return section.map(([x, z]) => [
      136 + 186 * ((x - p.axis) * Math.cos(a) + z * Math.sin(a)),
      65 + 186 * ((x - p.axis) * Math.sin(a) - z * Math.cos(a)),
    ]);
  };
  if (angles) line(svg, inset(p.alpha + angles[index] * gain), '#ffb46e', 2.4);
  line(svg, inset(p.alpha), '#dbedea', 1.8, angles ? '5 4' : '');
  add(svg, 'circle', { cx: 136, cy: 65, r: 4, fill: '#ffb46e' });
  add(svg, 'text', { x: 18, y: 32, fill: '#ffb46e', 'font-size': 19 }, 'xₑ / c = ' + num(p.axis));
  add(
    svg,
    'text',
    { x: 658, y: 276, fill: '#d2eae8', 'font-size': 19, 'text-anchor': 'end' },
    'L = ' + num(p.span) + ' m',
  );
  return { gain, flex };
}

export function chart(svg, x, rigid, elastic, label, station, invert = false, limits = null) {
  svg.replaceChildren();
  const all = limits ?? (rigid ?? []).concat(elastic ?? []);
  let lo = Math.min(0, ...all),
    hi = Math.max(0, ...all);
  if (hi - lo < 1e-8) {
    lo = -1;
    hi = 1;
  }
  const xmax = Math.max(...x);
  const X = (v) => 82 + (396 * v) / xmax;
  const Y = (v) => 16 + (181 * (invert ? v - lo : hi - v)) / (hi - lo);
  const tick = (v) => num(v, { maximumFractionDigits: 2 });
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4;
    line(
      svg,
      [
        [82, Y(v)],
        [478, Y(v)],
      ],
      '#cad2cc',
    );
    add(
      svg,
      'text',
      { x: 75, y: Y(v) + 5, 'text-anchor': 'end' },
      Math.abs(v) > 9999 ? v.toExponential(1) : tick(v),
    );
    const w = (i * Math.max(...x)) / 4;
    add(svg, 'text', { x: X(w), y: 217, 'text-anchor': 'middle' }, tick(w));
  }
  add(svg, 'text', { x: 280, y: 239, 'text-anchor': 'middle' }, label);
  const series = (values) => values.map((v, i) => [X(x[i]), Y(v)]);
  if (elastic) line(svg, series(elastic), '#ad401e', 3);
  if (rigid) line(svg, series(rigid), '#566c74', 2, '6 4');
  if (station != null)
    line(
      svg,
      [
        [X(station), 16],
        [X(station), 197],
      ],
      '#1b767c',
      2,
    );
}
