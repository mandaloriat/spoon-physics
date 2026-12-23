import { mountChrome } from '/shared/components.js';
import { t, num } from '/shared/i18n.js';
import { playback, fmt, downloadFlight, shareFlight } from '/shared/flight-playback.js';
import { plot } from '/shared/time-plot.js';
import { simulate, trim, csv, metrics, START, DT, MAX_PAIR } from './model.js';

mountChrome('quadrotor', { details: '#model' });
const $ = (id) => document.getElementById(id);
const label = (key, vars) => t(`drone.${key}`, vars);
const presets = {
  base: { tilt: 25, payload: 0, duration: 1.5, gust: 0, mode: 'fixed' },
  disturbance: { tilt: 20, payload: 200, duration: 2, gust: 2, mode: 'cosine' },
  heavy: { tilt: 40, payload: 800, duration: 1.5, gust: 0, mode: 'hold' },
};
const keys = Object.keys(presets.base);
let options, points, cursors;
const player = playback(DT, show);

function arrow(id, force) {
  const y = (id === 'weight' ? 1 : -1) * force * 6.6;
  $(id + 'Line').setAttribute('d', `M0 0V${y}`);
  $(id + 'Tip').setAttribute('transform', `translate(0 ${y}) rotate(${y > 0 ? 180 : 0})`);
}
function show(index) {
  const p = points[index];
  $('bank').textContent = 'φ ' + fmt(p.tilt, 1) + '°';
  $('distance').textContent = 'x ' + fmt(p.x) + ' m';
  $('height').textContent = 'Δh ' + fmt(p.h, 3) + ' m';
  $('thrust').textContent = label('lift', { value: fmt(p.vertical) });
  $('weight').textContent = label('weight', { value: fmt(p.weight) });
  $('vehicle').setAttribute('transform', `rotate(${p.tilt})`);
  // Follow the centre of mass. Move the one-metre grid behind the schematic.
  $('grid').setAttribute('patternTransform', `translate(${-64 * p.x} ${171 + 64 * p.h})`);
  $('level').setAttribute('transform', `translate(0 ${171 + 64 * p.h})`);
  arrow('left', p.left);
  arrow('right', p.right);
  arrow('weight', p.weight);
  for (const draw of cursors) draw(index);
}
function table(trials) {
  $('results').replaceChildren();
  for (const [mode, series] of Object.entries(trials)) {
    const result = metrics(series);
    const row = document.createElement('tr');
    if (mode === options.mode) row.setAttribute('aria-current', 'true');
    for (const text of [
      label(mode),
      fmt(result.error, 3) + ' m',
      fmt(series.at(-1).x, 1) + ' m',
      label(result.limited ? 'yes' : 'no'),
    ]) {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.append(cell);
    }
    $('results').append(row);
  }
}
function update(commit = true, preview = false) {
  options = Object.fromEntries(
    keys.map((k) => [k, k === 'mode' ? $(k).value : Number($(k).value)]),
  );
  const { tilt, payload, mode, gust } = options;
  const { maxTilt, required, weight } = trim(options);
  const trials = {};
  for (const strategy of ['fixed', 'cosine', 'hold']) {
    trials[strategy] = simulate({ ...options, mode: strategy });
  }
  points = trials[mode];
  const result = metrics(points);
  $('outcome').textContent = label(result.error <= 0.2 ? 'pass' : 'miss', {
    value: fmt(result.error * 100, 1),
  });
  $('target').textContent = tilt + '°';
  $('tilt').setAttribute('aria-valuetext', tilt + '°');
  $('cargo').setAttribute('visibility', payload ? 'visible' : 'hidden');
  $('loss').textContent = fmt(result.loss, 3) + ' m';
  $('required').textContent = fmt(required, 2) + ' N';
  const beyond = required > 2 * MAX_PAIR;
  $('comparison').textContent = label(
    beyond ? 'beyond' : result.limited ? 'clipped' : 'available',
    { angle: fmt(maxTilt, 1) },
  );
  $('required').classList.toggle('over', beyond);
  $('margin').textContent = label('margin', {
    weight: fmt(weight),
    angle: fmt(maxTilt, 1),
    thrust: fmt(required),
  });
  const other = mode === 'hold' ? 'fixed' : 'hold';
  $('toggle').textContent = label(mode === 'hold' ? 'disable' : 'enable');
  $('guide').textContent =
    label(beyond ? 'heavyGuide' : gust ? 'gustGuide' : 'baseGuide') + ' ' + label('seek');
  table(trials);
  const end = points.length - 1;
  const trace = (key, style = 'signal', steps = null) => ({ data: points, key, style, steps });
  const chart = (id, traces, origin = 0) => plot(id, traces, end, player.seek, origin);
  $('heightPlotLabel').textContent = label('track', { name: label(other) });
  cursors = [
    chart('heightPlot', [{ data: trials[other], key: 'h', style: 'reference' }, trace('h')]),
    chart('force', [trace('load', 'reference', 'down'), trace('vertical')], weight),
    chart('roll', [trace('target', 'reference', 'target'), trace('tilt')]),
    chart('motors', [trace('left'), trace('right', 'slow')], weight / 2),
  ];
  if (commit) shareFlight(options);
  const middle = Math.round((START + options.duration / 2) / DT);
  const pause = preview || matchMedia('(prefers-reduced-motion: reduce)').matches;
  player.reset(end, pause ? middle : 0, !pause);
}
function select(settings) {
  for (const key of keys) $(key).value = settings[key];
  update();
}
const query = new URLSearchParams(location.search);
const initial = { ...presets.base };
for (const key of keys) {
  const el = $(key);
  const value = query.get(key);
  if (key === 'tilt') {
    if (value && Number(value) >= 0 && Number(value) <= 40 && Number(value) % 5 === 0)
      initial.tilt = Number(value);
    el.oninput = () => update(false, true);
  } else {
    if ([...el.options].some((o) => o.value === value)) initial[key] = value;
  }
  el.onchange = () => update();
}
for (const id of ['duration', 'rate']) {
  for (const option of $(id).options)
    option.textContent = option.textContent.replace(option.value, num(Number(option.value)));
}
for (const [id, preset] of Object.entries(presets)) $(id).onclick = () => select(preset);
$('toggle').onclick = () =>
  select({ ...options, mode: options.mode === 'hold' ? 'fixed' : 'hold' });
$('tilted').onclick = () => player.seek(Math.round((START + options.duration / 2) / DT));
$('csv').onclick = () => downloadFlight('quadrotor.csv', csv(points, options));
select(initial);
$('lab').hidden = false;
