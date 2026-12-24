import { health, mountChrome, el } from '/shared/components.js';
import { t, num } from '/shared/i18n.js';
import { runSolve, setStatusOn } from '/shared/experiment.js';
import { downloadFlight } from '/shared/flight-playback.js';
import { outline } from '../airfoil/naca.js';
import { flowView, timeline } from './field.js';
import { wing, chart } from './drawing.js';

const $ = (id) => document.getElementById(id);
const msg = (key, vars) => t(`divergence.${key}`, vars);
const fmt = (v, d = 1) => num(v, { minimumFractionDigits: d, maximumFractionDigits: d });
mountChrome('divergence', { details: '#model' });
const dom = Object.fromEntries(
  ['run', 'cancel', 'dot', 'status', 'progress'].map((id) => [id, $(id)]),
);
$('repeat').append(
  ...Array.from($('playback').querySelector('.timebar').children, (child) => child.cloneNode(true)),
);
const controls = {
  gust: [-3, 3, 0.25, 1, 'm/s'],
  duration: [0.2, 1, 0.05, 0.4, 's'],
  mass: [2, 20, 0.5, 6, 'kg/m'],
  speed: [0, 100, 1, 40, 'm/s'],
  axis: [0.1, 0.55, 0.01, 0.38, '%'],
  alpha: [-6, 6, 0.25, 2, '°'],
  gj: [2000, 60000, 500, 12000, 'N·m²'],
  span: [2, 9, 0.1, 4, 'm'],
  chord: [0.4, 1.5, 0.05, 1, 'm'],
  taper: [0.3, 1, 0.05, 1, ''],
  stiffness_ratio: [0.1, 1, 0.05, 1, ''],
  ei: [30000, 600000, 1000, 150000, 'N·m²'],
  wall: [0.5, 3, 0.1, 1.5, 'mm'],
  elements: [8, 128, 1, 48, ''],
};
for (const [id, [min, max, step, value, unit]] of Object.entries(controls)) {
  const slider = ['speed', 'axis', 'alpha'].includes(id);
  const input = el('input', {
    id,
    type: slider ? 'range' : 'number',
    min,
    max,
    step,
    value,
    required: true,
  });
  const label = el(
    'label',
    {},
    el('span', { text: msg(id) + (slider || !unit ? '' : ' (' + unit + ')') }),
    input,
  );
  if (slider) label.append(el('output', { id: id + 'Out', for: id }));
  $(
    ['gust', 'mass', 'duration'].includes(id)
      ? 'pulseParams'
      : slider || id === 'gj'
        ? 'primary'
        : 'secondary',
  ).append(label);
}
const params = () =>
  Object.fromEntries(Object.keys(controls).map((id) => [id, $(id).valueAsNumber]));
const profile = () => ({ m: $('profile').selectedIndex * 0.02, p: 0.4, t: 0.12 });
let result,
  job,
  ready = false;
let frame = 0,
  playing = false,
  request;
const each = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
function preview() {
  stop();
  const transient = $('study').value === 'gust';
  $('pulseParams').hidden = !transient;
  each('#pulseParams input', (node) => (node.disabled = !transient));
  $('speed').min = transient ? 10 : 0;
  $('wingFields').hidden = $('playback').hidden = true;
  result = null;
  cursor = null;
  $('answer').hidden = $('distributions').hidden = $('probe').hidden = true;
  const p = params();
  $('speedOut').textContent = fmt(p.speed, 0) + ' m/s';
  $('axisOut').textContent = fmt(p.axis * 100, 0) + ' %';
  $('alphaOut').textContent = num(p.alpha) + '°';
  $('caption').textContent = $('profile').value + ' · ' + msg('rigid');
  $('scale').textContent = msg('axis') + ' ' + fmt(p.axis * 100, 0) + ' %';
  if ($('form').checkValidity()) wing($('wing'), p, profile());
  if (ready) setStatusOn(dom, msg('prompt'));
}
$('inputs').addEventListener('input', preview);
$('form').onreset = () => queueMicrotask(preview);
$('cancel').onclick = () => job?.cancel().catch(() => setStatusOn(dom, msg('cancelFail'), 'error'));
$('form').onsubmit = async (event) => {
  event.preventDefault();
  if (!ready || dom.run.disabled) return;
  preview();
  const p = params();
  p.fields = true;
  if ($('study').value !== 'gust') {
    p.gust = 0;
    p.duration = 0.4;
    p.mass = 6;
  }
  const geometry = {
    type: 'domain2d',
    bounds: [-1.5, -1.25, 2.5, 1.25],
    obstacle: { type: 'polygon2d', points: outline(profile()).slice(0, -1) },
  };
  $('inputs').disabled = $('reset').disabled = true;
  const response = await runSolve({
    dom,
    solver: 'lab.divergence',
    geometry,
    params: p,
    onJob: (j) => {
      job = j;
      dom.cancel.disabled = false;
    },
  });
  dom.cancel.disabled = true;
  job = null;
  dom.run.disabled = true;
  let fields;
  try {
    if (!response) return;
    const asset = response.artifacts.find((a) => a.name === 'wing.json');
    const data = await fetch(asset.url);
    if (!data.ok) throw new Error();
    fields = await data.json();
    if (!fields.flow || !!fields.frames !== (response.metrics.tip != null)) throw new Error();
  } catch {
    setStatusOn(dom, msg('failed'), 'error');
    return;
  } finally {
    $('inputs').disabled = $('reset').disabled = dom.run.disabled = false;
  }
  const { metrics: m, stats, data } = response;
  const curves = Object.fromEntries(data.traces.map((trace) => [trace.name, trace.values]));
  const x = data.traces.find((trace) => trace.name === 'cp_rigid').x.values;
  const f = fields.frames;
  const limits = {};
  if (f)
    for (const key of [
      'sigma',
      'tau',
      'shear',
      'bending',
      'torque',
      'deflection',
      'twist',
      'normal',
    ]) {
      limits[key] = [
        Math.min(...f[key].map((row) => Math.min(...row))),
        Math.max(...f[key].map((row) => Math.max(...row))),
      ];
    }
  const series = f?.bending.map((row) => row[0]);
  const peak = series?.reduce((best, v, i) => (Math.abs(v) > Math.abs(series[best]) ? i : best), 0);
  result = {
    p,
    curves,
    x,
    y: data.x.values,
    f,
    limits,
    series,
    peak,
    flow: flowView($('field'), fields.flow, p.speed, m.q),
  };
  if (f) {
    const bounds = [
      Math.min(...f.incidence.map((a) => Math.min(...a))),
      Math.max(...f.incidence.map((a) => Math.max(...a))),
    ];
    result.cpRange = curves.cp_rigid.concat(
      ...bounds.map((alpha) =>
        curves.cp_rigid.map(
          (cp, j) => cp + (curves.cp_slope[j] * (alpha - p.alpha) * Math.PI) / 180,
        ),
      ),
    );
  }
  frame = 0;
  const dynamic = f?.gust.length > 1;
  $('wingFields').hidden = false;
  $('playback').hidden = $('repeat').hidden = !dynamic;
  $('strength').hidden = $('probeBelow').hidden = $('box').hidden = !f;
  $('position').max = String(p.elements);
  if (dynamic) {
    each('.timeline', (node) => (node.max = f.gust.length - 1));
    $('frequencies').textContent = msg('freq', {
      b: fmt(f.frequencies[0], 2),
      t: fmt(f.frequencies[1], 2),
    });
    stop();
  }
  const stable = !!curves.twist;
  const large = f && f.incidence.some((row) => row.some((v) => Math.abs(v) > 8));
  const excessive = f && Math.max(...limits.deflection.map(Math.abs)) > 0.1 * p.span;
  const unstable = f && p.gust !== 0 && !dynamic;
  $('answer').hidden = $('distributions').hidden = false;
  $('elastic').hidden = $('probe').hidden = !stable;
  $('station').max = String(p.elements);
  $('station').value = String(p.elements);
  $('critical').textContent =
    m.critical_speed == null ? msg('absent') : fmt(m.critical_speed) + ' m/s';
  $('tip').textContent = stable ? fmt(m.tip, 2) + '°' : '—';
  $('bending').textContent = stable ? fmt(m.bending / 1000, 2) + ' kN·m' : '—';
  $('diagnosis').classList.toggle('warn', !stable || large || excessive || unstable);
  $('diagnosis').textContent = msg(
    !stable
      ? 'unstable'
      : unstable
        ? 'noDynamics'
        : excessive
          ? 'excessive'
          : large
            ? 'large'
            : m.moment_slope > 0
              ? 'positive'
              : 'negative',
  );
  $('verification').textContent =
    msg('check', { q: fmt(m.q, 0), b: fmt(m.rigid_bending / 1000, 2) }) +
    (m.relative_error == null
      ? ''
      : ' ' + msg('error', { e: fmt(100 * Math.abs(m.relative_error), 4) }));
  setStatusOn(
    dom,
    (stats.dolfinx ? 'DOLFINx' : 'NumPy') + ' · ' + msg('mesh', { n: p.elements }),
    'done',
  );
  inspect();
  if (matchMedia('(max-width:820px)').matches) $('status').scrollIntoView({ block: 'center' });
};
const units = {
  sigma: 'MPa',
  tau: 'MPa',
  bending: 'N·m',
  torque: 'N·m',
  shear: 'N',
  deflection: 'm',
};
const maxAbs = (values) => Math.max(...values.map(Math.abs));
let cursor;
function sample() {
  if (!result) return;
  const point = cursor && result.flow.sample(...cursor);
  $('marker').hidden = !point;
  if (point) {
    $('marker').style.left = cursor[0] * 100 + '%';
    $('marker').style.top = cursor[1] * 100 + '%';
  }
  $('sample').textContent = point
    ? msg('sample', { cp: fmt(point.cp, 2), dp: fmt(point.dp, 0), v: fmt(point.speed, 1) })
    : msg('hint');
}
$('field').onpointermove = $('field').onpointerdown = (event) => {
  const bounds = $('field').getBoundingClientRect();
  cursor = [
    (event.clientX - bounds.left) / bounds.width,
    (event.clientY - bounds.top) / bounds.height,
  ];
  sample();
};
$('field').onpointerleave = (event) => {
  if (event.pointerType === 'touch') return;
  cursor = null;
  sample();
};
function inspect() {
  if (!result) return;
  const { p, curves: c, x, y, f, limits, series, flow } = result;
  const i = $('station').valueAsNumber;
  const incidence = f?.incidence[frame][i] ?? p.alpha;
  const angle = f?.twist[frame];
  const load = f?.normal[frame];
  $('position').value = i;
  $('location').textContent = $('section').textContent = fmt(y[i], 2) + ' m';
  $('caption').textContent = $('profile').value + ' · ' + msg(f ? 'elastic' : 'rigid');
  const { gain, flex } = wing(
    $('wing'),
    p,
    profile(),
    angle,
    i,
    f && {
      deflection: f.deflection[frame],
      maxFlex: maxAbs(limits.deflection),
      maxAngle: maxAbs(limits.twist),
    },
  );
  $('scale').textContent = f
    ? msg('scale', {
        k: num(gain, { maximumSignificantDigits: 2 }),
        b: num(flex, { maximumSignificantDigits: 2 }),
      })
    : msg('rigidOnly');
  const cp =
    f && c.cp_rigid.map((v, j) => v + (c.cp_slope[j] * (incidence - p.alpha) * Math.PI) / 180);
  chart(
    $('load'),
    y,
    c.rigid,
    load,
    'y (m)',
    f ? y[i] : null,
    false,
    f ? [...limits.normal, ...c.rigid] : null,
  );
  chart($('pressure'), x, c.cp_rigid, cp, 'x/c', null, true, result.cpRange);
  const { lo, hi, unit } = flow.draw(incidence, $('property').value);
  const precision = unit === 'Pa' ? 0 : 1;
  $('lo').textContent = '≤ ' + fmt(lo, precision);
  $('mid').textContent = fmt((lo + hi) / 2, precision) + ' ' + unit;
  $('hi').textContent = '≥ ' + fmt(hi, precision);
  sample();
  $('local').textContent = f
    ? msg('measure', { s: fmt(y[i], 2), a: fmt(incidence, 2), f: fmt(load[i], 0) })
    : msg('rigidOnly');
  if (!f) return;
  $('tip').textContent = fmt(angle.at(-1), 2) + '°';
  $('bending').textContent = fmt(series[frame] / 1000, 2) + ' kN·m';
  const q = $('quantity').value;
  const values = f[q][frame];
  const peak = values.reduce((best, v, j) => (Math.abs(v) > Math.abs(values[best]) ? j : best), 0);
  const value = (j) => fmt(values[j], q === 'deflection' ? 4 : 2) + ' ' + units[q];
  chart($('stress'), y, null, values, 'y (m)', y[i], false, limits[q]);
  $('cut').textContent = msg('cut', { x: fmt(y[i], 2), v: value(i) });
  $('extreme').textContent = msg('extreme', { x: fmt(y[peak], 2), v: value(peak) });
  $('box').textContent = msg('box', { t: num(p.wall) });
  if (f.gust.length > 1) {
    each('.timeline', (node) => (node.value = frame));
    each('.time', (node) => (node.textContent = fmt(frame * f.dt, 3) + ' s'));
    $('motion').textContent = msg('motion', {
      g: fmt(f.gust[frame], 2),
      h: fmt(f.deflection[frame].at(-1) * 1000, 1),
      m: fmt(series[frame] / 1000, 2),
    });
    timeline($('history'), series, frame);
  }
}
$('position').oninput = () => {
  $('station').value = $('position').value;
  inspect();
};
$('station').oninput = $('property').onchange = $('quantity').onchange = inspect;
function stop() {
  playing = false;
  cancelAnimationFrame(request);
  each('.play', (node) => (node.textContent = msg('play')));
}
each(
  '.timeline',
  (node) =>
    (node.oninput = () => {
      stop();
      frame = node.valueAsNumber;
      inspect();
    }),
);
each(
  '.peak',
  (node) =>
    (node.onclick = () => {
      stop();
      frame = result.peak;
      inspect();
    }),
);
each(
  '.play',
  (node) =>
    (node.onclick = () => {
      if (playing) {
        stop();
        return;
      }
      if (!result?.f) return;
      const last = result.series.length - 1;
      if (frame >= last) frame = 0;
      const start = performance.now(),
        first = frame;
      playing = true;
      each('.play', (play) => (play.textContent = msg('pause')));
      function tick(now) {
        if (!playing) return;
        const next = Math.min(
          last,
          first + Math.max(0, Math.floor((now - start) / (4000 * result.f.dt))),
        );
        if (next !== frame || frame === 0) {
          frame = next;
          inspect();
        }
        if (frame >= last) stop();
        else request = requestAnimationFrame(tick);
      }
      request = requestAnimationFrame(tick);
    }),
);
$('csv').onclick = () => {
  if (!result) return;
  const { curves: c, y, f } = result;
  const rows = [
    'span_m,chord_m,rigid_N_per_m,twist_deg,elastic_N_per_m,t_s,gust_m_s,incidence_deg,h_m,V_N,M_Nm,T_Nm,sigma_top_MPa,tau_MPa',
  ];
  for (let j = 0; j < (f?.gust.length ?? 1); j++) {
    y.forEach((v, i) =>
      rows.push(
        [
          v,
          c.chord[i],
          c.rigid[i],
          f?.twist[j][i],
          f?.normal[j][i],
          f ? j * f.dt : 0,
          f?.gust[j],
          f?.incidence[j][i],
          f?.deflection[j][i],
          f?.shear[j][i],
          f?.bending[j][i],
          f?.torque[j][i],
          f?.sigma[j][i],
          f?.tau[j][i],
        ].join(','),
      ),
    );
  }
  downloadFlight('wing.csv', rows.join('\n'));
};
dom.run.disabled = true;
preview();
health()
  .then((h) => {
    ready = h.jobs_enabled && h.solvers.includes('lab.divergence');
    dom.run.disabled = !ready;
    setStatusOn(dom, msg(ready ? 'prompt' : 'offline'));
  })
  .catch(() => setStatusOn(dom, msg('offline'), 'error'));
