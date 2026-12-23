import { mountChrome } from '/shared/components.js';
import { t, num, language } from '/shared/i18n.js';
import { readAtlas, simulate } from './model.js';
import { chart } from './plots.js';

mountChrome('flutter', { details: '#model' });
const $ = (id) => document.getElementById(id);
const fmt = (x, n = 2) => num(x, { maximumFractionDigits: n, minimumFractionDigits: n });
const label = (key, vars) => t(`flutter.${key}`, vars);
const wind = $('wind');
const clock = $('clock');
const options = ['stiffness', 'damping', 'initial'];
const query = new URLSearchParams(location.search);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let atlas,
  rows,
  critical,
  row,
  response,
  draw,
  frame,
  start,
  playing = false;

function saveSettings() {
  const url = new URL(location.href);
  url.searchParams.set('wind', row === critical ? 'onset' : row.u);
  for (const key of options) url.searchParams.set(key, $(key).value);
  url.searchParams.set('lang', language);
  history.replaceState(null, '', url);
  for (const a of document.querySelectorAll('.lang-switch a')) {
    url.searchParams.set('lang', a.lang);
    a.href = url.href;
  }
}
function selectCase(speed) {
  const matched = atlas.cases.find(
    (c) => c.k === Number($('stiffness').value) && c.z === Number($('damping').value),
  );
  critical = matched.critical;
  rows = [...matched.rows, critical].sort((a, b) => a.u - b.u);
  wind.min = 0;
  wind.max = rows.length - 1;
  const chosen =
    speed === 'onset'
      ? critical
      : (rows.find((r) => r.u === Number(speed)) ?? rows.find((r) => r.u === 45));
  wind.value = rows.indexOf(chosen);
  update();
}

function show(i) {
  clock.value = i;
  const point = response.samples[i];
  const { time, h, alpha, rate } = point;
  $('time').textContent = fmt(time) + ' s';
  clock.setAttribute('aria-valuetext', $('time').textContent);
  $('height').textContent = 'h = ' + fmt(h, 1) + ' mm';
  $('pitch').textContent = 'α = ' + fmt(alpha) + '°';
  // Centre of rotation at 40% chord. Screen y increases downwards and
  // a clockwise SVG rotation makes the nose rise (positive pitch).
  const y = 157 + (h / 1000) * 370 * 2;
  $('wing').setAttribute('transform', 'translate(290 ' + y + ') rotate(' + 2 * alpha + ')');
  const spring = ['M290 19', 'L290 33'];
  for (let j = 0; j < 12; j++)
    spring.push('L' + (j % 2 ? 302 : 278) + ' ' + (33 + ((y - 45) * (j + 1)) / 13));
  $('spring').setAttribute('d', spring.join(' ') + ' L290 ' + (y - 12) + ' V' + y);
  draw.pitch(time, alpha);
  draw.plunge(time, h);
  draw.phase(alpha, rate);
}

function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  $('play').textContent = label('play');
}
function animate(now) {
  if (!playing) return;
  if (start === null)
    start = now - (clock.valueAsNumber * atlas.dt * 1000) / Number($('rate').value);
  const i = Math.min(
    Number(clock.max),
    Math.max(0, Math.floor(((now - start) * Number($('rate').value)) / (atlas.dt * 1000))),
  );
  show(i);
  if (i === Number(clock.max)) stop();
  else frame = requestAnimationFrame(animate);
}
function play() {
  if (clock.value === clock.max) show(0);
  playing = true;
  $('play').textContent = label('pause');
  start = null;
  frame = requestAnimationFrame(animate);
}
function update({ commit = true } = {}) {
  const resume = playing;
  stop();
  row = rows[wind.valueAsNumber];
  response = simulate(atlas, row, Number($('initial').value));
  const samples = response.samples;
  clock.max = samples.length - 1;
  $('limit').hidden = !response.limited;
  const dominant = row.poles[0];
  const state = row === critical ? 'neutral' : dominant.growth > 0 ? 'unstable' : 'stable';
  $('state').textContent = label(state);
  $('state').dataset.regime = state;
  $('speed').textContent = fmt(row.u, row === critical ? 2 : 0) + ' m/s';
  wind.setAttribute('aria-valuetext', $('speed').textContent);
  $('threshold').textContent = fmt(critical.u) + ' m/s';
  $('frequency').textContent = fmt(dominant.omega / (2 * Math.PI)) + ' Hz';
  $('growth').textContent = fmt(row === critical ? 0 : dominant.growth, 3) + ' s⁻¹';
  $('interpret').textContent = label(state + 'Note');
  $('pairs').replaceChildren();
  row.poles.forEach(({ growth, omega }, i) => {
    if (row === critical && i === 0) growth = 0;
    const tr = document.createElement('tr');
    for (const text of [
      i + 1,
      fmt(omega / (2 * Math.PI)),
      fmt(growth, 3),
      fmt(growth ? (-100 * growth) / Math.hypot(growth, omega) : 0) + '%',
    ]) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    }
    $('pairs').append(tr);
  });
  draw = {
    pitch: chart(
      'trace',
      samples.map((p) => [p.time, p.alpha]),
      { symmetric: true },
    ),
    plunge: chart(
      'plunge',
      samples.map((p) => [p.time, p.h]),
      { symmetric: true },
    ),
    phase: chart(
      'phase',
      samples.map((p) => [p.alpha, p.rate]),
      { symmetric: true, zero: true },
    ),
  };
  chart(
    'sweep',
    rows.map((r) => [r.u, r.poles[0].growth]),
    { vertical: critical.u },
  )(row.u, dominant.growth);
  show(0);
  if (commit) saveSettings();
  if (resume) play();
}

function exportData() {
  const lines = [
    'speed_m_s,stiffness_factor,damping_ratio,initial_pitch_deg,time_s,plunge_mm,pitch_deg,pitch_rate_deg_s',
  ];
  const params = [row.u, ...options.map((key) => $(key).value)];
  for (const p of response.samples) lines.push([...params, p.time, p.h, p.alpha, p.rate].join(','));
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'flutter.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function load() {
  const res = await fetch('./atlas.bin');
  if (!res.ok) throw new Error('Flutter data unavailable');
  atlas = readAtlas(await res.arrayBuffer());
  for (const key of options) {
    const el = $(key);
    if ([...el.options].some((o) => o.value === query.get(key))) el.value = query.get(key);
    el.onchange = () => selectCase(row === critical ? 'onset' : row.u);
  }
  // History writes are rate-limited in some browsers. Commit once per drag.
  wind.oninput = () => update({ commit: false });
  wind.onchange = saveSettings;
  clock.oninput = () => {
    stop();
    show(clock.valueAsNumber);
  };
  $('play').onclick = () => (playing ? stop() : play());
  $('reset').onclick = () => {
    stop();
    show(0);
  };
  $('rate').onchange = () => {
    start = null;
  };
  $('csv').onclick = exportData;
  for (const [id, diff] of [
    ['below', -2],
    ['at', 0],
    ['above', 2],
  ]) {
    $(id).onclick = () => {
      wind.value = Math.min(rows.length - 1, rows.indexOf(critical) + diff);
      update();
      if (!motion.matches && !playing) play();
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  selectCase(query.get('wind'));
  $('loading').hidden = true;
  $('lab').hidden = false;
  if (!motion.matches && !playing) play();
}
load().catch((error) => {
  $('loading').textContent = label('failed');
  console.warn(error);
});
