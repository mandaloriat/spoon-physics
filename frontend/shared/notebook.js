import { el } from './components.js';
import { language, t } from './i18n.js';
import { trialValue } from './trials.js';

function plot(svg, rows, labels, formats) {
  svg.replaceChildren();
  svg.toggleAttribute('hidden', rows.length < 2);
  if (rows.length < 2) return;
  svg.setAttribute('aria-label', labels.join(' / '));
  function mark(tag, attrs, text = '') {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.textContent = text;
    svg.append(node);
  }
  const axes = ['x', 'y'].map((key, i) => {
    const values = rows.map((r) => r[key]);
    const lo = Math.min(...values),
      hi = Math.max(...values);
    const scale = (v) => (v - lo) / (hi - lo || 1);
    const pos = (v) => (i ? 150 - 111 * scale(v) : 70 + 348 * scale(v));
    for (const v of new Set([lo, hi])) {
      mark(
        'text',
        { x: i ? 59 : pos(v), y: i ? pos(v) + 4 : 172, 'text-anchor': i ? 'end' : 'middle' },
        formats[i](v),
      );
    }
    return pos;
  });
  const [x, y] = axes;
  mark('path', { d: 'M70 27V150H432', stroke: 'currentColor', fill: 'none' });
  mark('text', { x: 5, y: 14 }, labels[1]);
  mark('text', { x: 244, y: 191, 'text-anchor': 'middle' }, labels[0]);
  for (const row of rows)
    mark('circle', { cx: x(row.x), cy: y(row.y), r: 5, fill: 'var(--accent)' });
}

// Save input values only. Reconstruct the readings with the current model on reload.
const memory = new Map();
export function notebook(name, labels, formats, read, onChange) {
  const key = 'spoon-physics:desk:v1:' + name;
  if (!memory.has(key)) {
    const values = new Set();
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(data))
        for (const x of data) {
          if (typeof x === 'number' && trialValue(name, String(x)) !== null) values.add(x);
        }
    } catch {
      /* Private browsing can disable storage. */
    }
    memory.set(key, values);
  }
  const values = memory.get(key);
  const $ = (id) => document.getElementById(id);
  const data = () => [...values].sort((a, b) => a - b).map(read);
  function render() {
    $('notes').hidden = !values.size;
    $('rows').replaceChildren();
    $('x-name').textContent = labels[0];
    $('y-name').textContent = labels[1];
    const rows = data();
    for (const { x, y } of rows) {
      const remove = el('button', {
        text: '×',
        'aria-label': t('desk.remove') + ' ' + formats[0](x),
        onclick: () => {
          values.delete(x);
          save();
          $('note').focus();
        },
      });
      $('rows').append(
        el(
          'tr',
          {},
          el('td', { text: formats[0](x) }),
          el('td', { text: formats[1](y) }),
          el('td', {}, remove),
        ),
      );
    }
    plot($('plot'), rows, labels, formats);
    $('next').textContent = t(rows.length < 2 ? 'desk.next' : 'desk.local');
  }
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify([...values]));
    } catch {
      /* In-memory only. */
    }
    render();
    onChange();
  }
  $('csv').onclick = () => {
    const csv = [
      labels.map((v) => '"' + v.replaceAll('"', '""') + '"').join(','),
      ...data().map(({ x, y }) => x + ',' + Number(y.toFixed(5))),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: 'spoon-' + name + '.csv' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  render();
  return {
    has: (x) => values.has(x),
    add: (x) => {
      values.add(x);
      save();
    },
  };
}

export function prepareSheet(copy, labels, xs, format, name) {
  const sheet = document.getElementById('sheet');
  const put = (selector, value) => {
    sheet.querySelector(selector).textContent = value;
  };
  put('h1', copy('question'));
  put('#conditions', copy('caption') + ' · ' + copy('name'));
  put('#guess', copy('guess'));
  put('#discuss', copy('discuss'));
  put('small', location.host + '/?lab=' + name + '&lang=' + language + '&class=student');
  sheet
    .querySelector('thead')
    .replaceChildren(
      el('tr', {}, ...labels.concat(t('desk.observation')).map((text) => el('th', { text }))),
    );
  sheet
    .querySelector('tbody')
    .replaceChildren(
      ...xs
        .concat(null)
        .map((x) =>
          el('tr', {}, el('td', { text: x === null ? '' : format(x) }), el('td'), el('td')),
        ),
    );
}
