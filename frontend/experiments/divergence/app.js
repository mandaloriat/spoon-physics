import { health, mountChrome, el } from '/shared/components.js';
import { t, num } from '/shared/i18n.js';
import { runSolve, setStatusOn } from '/shared/experiment.js';
import { downloadFlight } from '/shared/flight-playback.js';
import { outline } from '../airfoil/naca.js';
import { wing, chart } from './drawing.js';

const $ = (id) => document.getElementById(id);
const msg = (key, vars) => t(`divergence.${key}`, vars);
const fmt = (v, d = 1) => num(v, { minimumFractionDigits: d, maximumFractionDigits: d });
mountChrome('divergence', { details: '#model' });
const dom = Object.fromEntries(
  ['run', 'cancel', 'dot', 'status', 'progress'].map((id) => [id, $(id)]),
);
const controls = {
  speed: [0, 100, 1, 40, 'm/s'],
  axis: [0.1, 0.55, 0.01, 0.38, '%'],
  alpha: [-6, 6, 0.25, 2, '°'],
  gj: [2000, 60000, 500, 12000, 'N·m²'],
  span: [2, 9, 0.1, 4, 'm'],
  chord: [0.4, 1.5, 0.05, 1, 'm'],
  taper: [0.3, 1, 0.05, 1, ''],
  stiffness_ratio: [0.1, 1, 0.05, 1, ''],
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
  $(slider || id === 'gj' ? 'primary' : 'secondary').append(label);
}
const params = () =>
  Object.fromEntries(Object.keys(controls).map((id) => [id, $(id).valueAsNumber]));
const profile = () => ({ m: $('profile').selectedIndex * 0.02, p: 0.4, t: 0.12 });
let result,
  job,
  ready = false;
function preview() {
  result = null;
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
  $('inputs').disabled = $('reset').disabled = false;
  dom.cancel.disabled = true;
  job = null;
  if (!response) return;
  const { metrics: m, stats, data } = response;
  const curves = Object.fromEntries(data.traces.map((trace) => [trace.name, trace.values]));
  const x = data.traces.find((trace) => trace.name === 'cp_rigid').x.values;
  result = { p, curves, x, y: data.x.values };
  const stable = !!curves.twist;
  const large = stable && curves.twist.some((a) => Math.abs(p.alpha + a) > 8);
  $('answer').hidden = $('distributions').hidden = false;
  $('elastic').hidden = $('probe').hidden = !stable;
  $('station').max = String(p.elements);
  $('station').value = String(p.elements);
  $('critical').textContent =
    m.critical_speed == null ? msg('absent') : fmt(m.critical_speed) + ' m/s';
  $('tip').textContent = stable ? fmt(m.tip, 2) + '°' : '—';
  $('bending').textContent = stable ? fmt(m.bending / 1000, 2) + ' kN·m' : '—';
  $('diagnosis').classList.toggle('warn', !stable || large);
  $('diagnosis').textContent = msg(
    !stable ? 'unstable' : large ? 'large' : m.moment_slope > 0 ? 'positive' : 'negative',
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
function inspect() {
  if (!result) return;
  const { p, curves: c, x, y } = result;
  const i = $('station').valueAsNumber;
  const angle = c.twist?.[i] ?? 0;
  $('location').textContent = fmt(y[i], 2) + ' m';
  $('caption').textContent = $('profile').value + ' · ' + msg(c.twist ? 'elastic' : 'rigid');
  const factor = wing($('wing'), p, profile(), c.twist, i);
  $('scale').textContent = c.twist ? msg('scale', { k: fmt(factor, 1) }) : msg('rigidOnly');
  const cp = c.twist && c.cp_rigid.map((v, j) => v + (c.cp_slope[j] * angle * Math.PI) / 180);
  chart($('load'), y, c.rigid, c.elastic, 'y (m)', c.twist ? y[i] : null);
  chart($('pressure'), x, c.cp_rigid, cp, 'x/c', null, true);
  $('local').textContent = c.twist
    ? msg('measure', { s: fmt(y[i], 2), a: fmt(p.alpha + angle, 2), f: fmt(c.elastic[i], 0) })
    : msg('rigidOnly');
}
$('station').oninput = inspect;
$('csv').onclick = () => {
  if (!result) return;
  const { curves: c, y } = result;
  const rows = y.map((v, i) => [v, c.chord[i], c.rigid[i], c.twist?.[i], c.elastic?.[i]].join(','));
  downloadFlight(
    'wing.csv',
    ['span_m,chord_m,rigid_N_per_m,twist_deg,elastic_N_per_m', ...rows].join('\n'),
  );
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
