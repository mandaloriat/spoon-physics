import { mountChrome } from '/shared/components.js';
import { num, t } from '/shared/i18n.js';
import { asCsv, simulate, validate, windows } from './model.js';
import { flightPlots } from './plots.js';
import { playback, fmt, downloadFlight, shareFlight } from '/shared/flight-playback.js';

mountChrome('longitudinal', { details: '#model' });
const $ = (id) => document.getElementById(id);
const label = (key, vars) => t(`flight.${key}`, vars);
const keys = ['command', 'amplitude', 'duration', 'gain'];
let model, params, points, baseline, cursors, view, player;

function show(index) {
  const p = points[index];
  $('speed').textContent = fmt(p.speed) + ' m/s';
  $('height').textContent = 'Δh ' + fmt(p.height) + ' m';
  for (const [id, symbol] of [
    ['pitch', 'θ'],
    ['gamma', 'γ'],
    ['alpha', 'Δα'],
  ])
    $(id).textContent = symbol + ' ' + fmt(p[id]) + '°';
  // The nose points right. The all-moving tail extends left from its hinge.
  $('plane').setAttribute('transform', `rotate(${-p.pitch} 320 124)`);
  $('velocity').setAttribute('transform', `rotate(${-p.gamma} 320 124)`);
  $('tail').setAttribute('transform', `rotate(${-p.elevator} -137 -6)`);
  for (const draw of cursors) draw(index);
}
function drawWindow(name) {
  view = name;
  const short = view === 'short';
  const end = Math.round(windows[view] / model.dt);
  for (const key of Object.keys(windows)) $(key).setAttribute('aria-pressed', String(key === view));
  $('guide').textContent =
    label(short ? 'shortGuide' : params.command === 'doublet' ? 'doubletGuide' : 'longGuide') +
    ' ' +
    label(params.gain ? 'overlay' : 'single');
  cursors = flightPlots({ short, end, points, baseline, seek: player.seek, speed: model.speed });
  shareFlight({ ...params, view });
  player.reset(end);
}
function update() {
  params = Object.fromEntries(
    keys.map((k) => [k, k === 'command' ? $(k).value : Number($(k).value)]),
  );
  points = simulate(model, params);
  baseline = params.gain ? simulate(model, { ...params, gain: 0 }) : points;
  const peak = (data, key) => data.reduce((best, p) => Math.max(best, Math.abs(p[key])), 0);
  const rate = peak(points, 'q');
  const reference = peak(baseline, 'q');
  $('peak').textContent = fmt(rate) + ' °/s';
  $('excursion').textContent = fmt(peak(points, 'height')) + ' m';
  $('comparison').textContent = params.gain
    ? label('compare', {
        value: fmt(reference),
        percent: fmt(100 * (1 - rate / reference), 1),
      })
    : label('try');
  $('toggle').textContent = label(params.gain ? 'disable' : 'enable');
  const system = model.cases.find((c) => c.gain === params.gain);
  $('pairs').replaceChildren();
  system.modes.forEach(({ growth, omega }, i) => {
    const tr = document.createElement('tr');
    for (const text of [
      label(i ? 'long' : 'short'),
      fmt((2 * Math.PI) / omega) + ' s',
      fmt(-Math.log(2) / growth) + ' s',
      fmt((-100 * growth) / Math.hypot(growth, omega), 1) + '%',
    ]) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    }
    $('pairs').append(tr);
  });
  drawWindow(view);
}
async function load() {
  const response = await fetch('./flight.json');
  if (!response.ok) throw new Error('Flight data unavailable');
  model = validate(await response.json());
  const query = new URLSearchParams(location.search);
  for (const id of ['amplitude', 'duration', 'gain', 'rate']) {
    for (const option of $(id).options) {
      if (option.value === '0') continue;
      option.textContent = option.textContent.replace(option.value, num(Number(option.value)));
    }
  }
  for (const key of keys) {
    const el = $(key);
    if ([...el.options].some((o) => o.value === query.get(key))) el.value = query.get(key);
    el.onchange = update;
  }
  view = query.get('view') === 'long' ? 'long' : 'short';
  for (const name of Object.keys(windows)) {
    $(name).onclick = () => {
      $('rate').value = name === 'short' ? '1' : '5';
      drawWindow(name);
    };
  }
  if (view === 'long') $('rate').value = '5';
  player = playback(model.dt, show);
  $('release').onclick = () =>
    player.seek(Math.round((params.duration * (params.command === 'doublet' ? 2 : 1)) / model.dt));
  $('toggle').onclick = () => {
    $('gain').value = params.gain ? '0' : '0.06';
    update();
  };
  $('csv').onclick = () => downloadFlight('longitudinal.csv', asCsv(points, params));
  update();
  $('loading').hidden = true;
  $('lab').hidden = false;
}
load().catch((error) => {
  $('loading').textContent = label('failed');
  console.warn(error);
});
