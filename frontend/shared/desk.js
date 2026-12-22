import { language, num, t } from './i18n.js';
import { loadBasis } from './wing-basis.js';
import { trialValue, trials } from './trials.js';
import { paintTrial } from './diagrams.js';
import { notebook, prepareSheet } from './notebook.js';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const topics = document.querySelectorAll('[data-topic]');
const fields = document.querySelectorAll('[data-field]');
const slider = $('incidence');
const mode = $('class-mode');
const canvas = $('wind-tunnel');
const legend = $('legend');
const initial = Object.hasOwn(trials, query.get('lab')) ? query.get('lab') : 'airfoil';
const student = query.get('class') === 'student';
const lastInputs = new Map();
let classroom = student || query.get('class') === '1';
let field = query.get('field') === 'pressure' ? 'pressure' : 'speed';
let frame,
  selection = 0,
  active,
  resetCover,
  loadedWing,
  loadedData;

// Keep the wing usable without the other assets, and vice versa.
async function model(name) {
  if (name === 'airfoil') {
    if (!loadedWing) {
      const [atAngle, { paintWing }] = await Promise.all([
        loadBasis(),
        import('./wing-preview.js'),
      ]);
      loadedWing = {
        read: (x) => ({ x, y: atAngle(x, false).lift }),
        draw: (x) => paintWing(canvas, atAngle(x), field, legend),
      };
    }
    return loadedWing;
  }
  if (!loadedData) {
    const res = await fetch('/assets/lessons.json');
    if (!res.ok) throw new Error('Missing lesson data');
    loadedData = await res.json();
  }
  const read = (x) => loadedData[name].find((row) => row.x === x);
  return { read, draw: (x) => paintTrial(name, canvas, read(x), loadedData.members, legend) };
}

function shareUrl(lang = language, forStudent = student) {
  const url = new URL('/', location.origin);
  url.searchParams.set('lang', lang);
  url.searchParams.set('lab', active);
  url.searchParams.set('value', slider.value);
  if (classroom) url.searchParams.set('class', forStudent ? 'student' : '1');
  if (active === 'airfoil' && field === 'pressure') url.searchParams.set('field', field);
  return url.href;
}

function syncLinks() {
  $('open-wing').href =
    '/experiments/' +
    active +
    '/?' +
    trials[active].param +
    '=' +
    slider.value +
    '&lang=' +
    language;
  document.querySelectorAll('.lang-switch a').forEach((a) => {
    a.href = shareUrl(a.lang);
  });
  $('publish').hidden = active !== 'heatsink' || classroom;
  $('publish').href = '/publish/heatsink/?lang=' + language + '&fins=' + slider.value;
  $('manual-link').hidden = true;
  $('copy').textContent = t('desk.share');
}

function syncMode() {
  mode.setAttribute('aria-pressed', String(classroom));
  $('class-tools').hidden = !classroom;
  $('teaching').hidden = !classroom || student;
  $('copy').hidden = student;
  if (student) document.querySelector('#class-tools span').textContent = t('desk.predictFirst');
  $('teaching').open = false;
  resetCover?.();
}
mode.onclick = () => {
  classroom = !classroom;
  syncMode();
};
$('print').onclick = () => window.print();
$('copy').onclick = async () => {
  const url = shareUrl(language, true);
  try {
    await navigator.clipboard.writeText(url);
    if (url === shareUrl(language, true)) $('copy').textContent = t('desk.copied');
  } catch {
    $('manual-link').hidden = false;
    $('manual-link').value = url;
    $('manual-link').select();
  }
};

async function choose(name) {
  const token = ++selection;
  cancelAnimationFrame(frame);
  resetCover = null;
  $('topics').hidden = false;
  $('preview').hidden = true;
  $('notes').hidden = true;
  $('unavailable').hidden = true;
  $('static-wing').hidden = name !== 'airfoil';
  mode.hidden = true;
  $('class-tools').hidden = true;
  $('teaching').hidden = true;
  $('sheet').hidden = true;
  const copy = (k) => t(`desk.${name}.${k}`);
  for (const button of topics)
    button.setAttribute('aria-pressed', String(button.dataset.topic === name));
  $('question').textContent = copy('question');
  $('instruction').textContent = copy('instruction');
  try {
    const { read, draw } = await model(name);
    if (token !== selection) return;
    active = name;
    const cfg = trials[name];
    const labels = [
      copy('input') + (cfg.unit ? ' (' + cfg.unit + ')' : ''),
      copy('output') + ' (' + cfg.result + ')',
    ];
    const formatX = (x) => num(x, { minimumFractionDigits: cfg.step < 1 ? 1 : 0 });
    const formatY = (y) =>
      num(y, { maximumFractionDigits: cfg.digits, minimumFractionDigits: cfg.digits });
    const inputLabel = (v) =>
      formatX(v) + (cfg.unit === '°' ? '°' : cfg.unit ? ' ' + cfg.unit : '');
    Object.assign(slider, {
      min: cfg.min,
      max: cfg.max,
      step: cfg.step,
      value:
        lastInputs.get(name) ??
        (name === initial ? trialValue(name, query.get('value')) : null) ??
        cfg.start,
    });
    $('variable').textContent = copy('input');
    $('quantity').textContent = copy('output');
    $('caption').textContent = copy('caption');
    $('open-wing').textContent = copy('open') + ' →';
    $('fields').hidden = name !== 'airfoil';
    $('lesson-plan').textContent = t('desk.plan');
    $('key').textContent = student ? '' : copy('key');
    $('follow-up').textContent = copy('discuss');
    document.querySelector('.limits span:first-child').textContent = inputLabel(cfg.min);
    document.querySelector('.limits span:last-child').textContent = inputLabel(cfg.max);
    let covered = false;
    function actions() {
      const recorded = book.has(slider.valueAsNumber);
      $('note').textContent = t(recorded ? 'desk.noted' : 'desk.note');
      $('note').disabled = recorded;
    }
    const book = notebook(name, labels, [formatX, formatY], read, actions);
    prepareSheet(copy, labels, cfg.examples, formatX, name);
    function reading() {
      const x = slider.valueAsNumber;
      const label = inputLabel(x);
      $('angle').textContent = label;
      slider.setAttribute('aria-valuetext', label);
      $('reveal').hidden = !covered;
      $('lift').hidden = covered;
      $('lift').textContent = covered ? '' : formatY(read(x).y) + ' ' + cfg.result;
      $('bridge-limit').hidden = name !== 'truss' || read(x).ratio <= 1;
      $('note').hidden = covered;
      $('notes').hidden = covered || !$('rows').children.length;
      legend.hidden = name !== 'airfoil' && (name !== 'heatsink' || covered);
      actions();
      syncLinks();
    }
    resetCover = () => {
      covered = classroom;
      reading();
    };
    slider.oninput = () => {
      lastInputs.set(name, slider.valueAsNumber);
      $('teaching').open = false;
      resetCover();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw(slider.valueAsNumber));
    };
    $('reveal').onclick = () => {
      covered = false;
      reading();
      slider.focus();
    };
    $('note').onclick = () => book.add(slider.valueAsNumber);
    function setField(next) {
      field = next;
      for (const b of fields) b.setAttribute('aria-pressed', String(b.dataset.field === field));
      syncLinks();
      draw(slider.valueAsNumber);
    }
    for (const b of fields) b.onclick = () => setField(b.dataset.field);
    syncMode();
    setField(field);
    $('static-wing').hidden = true;
    $('preview').hidden = false;
    $('sheet').hidden = false;
    mode.hidden = student;
  } catch (error) {
    if (token === selection) $('unavailable').hidden = false;
    console.warn('Preview unavailable', error);
  }
}
for (const button of topics) button.onclick = () => choose(button.dataset.topic);
choose(initial);
