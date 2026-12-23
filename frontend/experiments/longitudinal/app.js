import { mountChrome } from '/shared/components.js';
import { language, num, t } from '/shared/i18n.js';
import { asCsv, simulate, validate, windows } from './model.js';
import { plot } from './plots.js';

mountChrome('longitudinal', { details: '#model' });
const $ = (id) => document.getElementById(id);
const label = (key, vars) => t(`flight.${key}`, vars);
const fmt = (x, n = 2) => num(x, { minimumFractionDigits: n, maximumFractionDigits: n });
const clock = $('clock');
const keys = ['command', 'amplitude', 'duration', 'gain'];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let model, params, points, baseline, cursors, view, frame, start;
let playing = false;

function save() {
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  for (const key of keys) url.searchParams.set(key, $(key).value);
  url.searchParams.set('view', view);
  history.replaceState(null, '', url);
  for (const link of document.querySelectorAll('.lang-switch a')) {
    url.searchParams.set('lang', link.lang);
    link.href = url.href;
  }
}
function show(index) {
  const p = points[index];
  clock.value = index;
  $('time').textContent = fmt(p.time) + ' s';
  clock.setAttribute('aria-valuetext', $('time').textContent);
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
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  $('play').textContent = label('play');
}
function seek(i) {
  stop();
  show(i);
}
function animate(now) {
  if (!playing) return;
  const step = (1000 * model.dt) / Number($('rate').value);
  if (start === null) start = now - clock.valueAsNumber * step;
  const end = Number(clock.max);
  const i = Math.min(end, Math.max(0, Math.round((now - start) / step)));
  show(i);
  if (i === end) stop();
  else frame = requestAnimationFrame(animate);
}
function play() {
  if (clock.value === clock.max) show(0);
  playing = true;
  start = null;
  $('play').textContent = label('pause');
  frame = requestAnimationFrame(animate);
}
function drawWindow(name) {
  stop();
  view = name;
  const short = view === 'short';
  const end = Math.round(windows[view] / model.dt);
  clock.max = end;
  for (const key of Object.keys(windows)) $(key).setAttribute('aria-pressed', String(key === view));
  $('guide').textContent =
    label(short ? 'shortGuide' : params.command === 'doublet' ? 'doubletGuide' : 'longGuide') +
    ' ' +
    label(params.gain ? 'overlay' : 'single');
  const chart = (id, key) => {
    $(id + 'Label').textContent = label(key);
    const traces = [{ data: points, key, style: 'signal' }];
    if (params.gain) traces.unshift({ data: baseline, key, style: 'reference' });
    return plot(id, traces, end, seek, key === 'speed' ? model.speed : 0);
  };
  cursors = [
    chart('first', short ? 'q' : 'height'),
    chart('second', short ? 'alpha' : 'speed'),
    plot(
      'input',
      [
        { data: points, key: 'pilot', style: 'reference', steps: true },
        { data: points, key: 'elevator', style: 'signal', steps: true },
      ],
      end,
      seek,
    ),
    plot(
      'modes',
      [
        { data: points, key: 'fast', style: 'signal' },
        { data: points, key: 'slow', style: 'slow' },
      ],
      end,
      seek,
    ),
  ];
  show(0);
  save();
  if (!motion.matches) play();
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
function download() {
  const url = URL.createObjectURL(new Blob([asCsv(points, params)], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'longitudinal.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  $('play').onclick = () => (playing ? stop() : play());
  $('release').onclick = () =>
    seek(Math.round((params.duration * (params.command === 'doublet' ? 2 : 1)) / model.dt));
  $('toggle').onclick = () => {
    $('gain').value = params.gain ? '0' : '0.06';
    update();
  };
  $('rate').onchange = () => {
    start = null;
  };
  $('csv').onclick = download;
  clock.oninput = () => seek(clock.valueAsNumber);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  update();
  $('loading').hidden = true;
  $('lab').hidden = false;
}
load().catch((error) => {
  $('loading').textContent = label('failed');
  console.warn(error);
});
