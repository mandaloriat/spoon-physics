import { num, t, language } from './i18n.js';

const $ = (id) => document.getElementById(id);
export const fmt = (x, n = 2) => num(x, { minimumFractionDigits: n, maximumFractionDigits: n });

export function shareFlight(settings) {
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  for (const [key, value] of Object.entries(settings)) url.searchParams.set(key, value);
  history.replaceState(null, '', url);
  for (const link of document.querySelectorAll('.lang-switch a')) {
    url.searchParams.set('lang', link.lang);
    link.href = url.href;
  }
}

export function downloadFlight(name, csv) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Playback is a view on a uniformly sampled trace. Simulation time never
// depends on frame rate. A manual seek always pauses the current run.
export function playback(dt, render) {
  const clock = $('clock');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame,
    start,
    playing = false;
  function show(index) {
    clock.value = index;
    $('time').textContent = fmt(index * dt) + ' s';
    clock.setAttribute('aria-valuetext', $('time').textContent);
    render(index);
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frame);
    $('play').textContent = t('flight.play');
  }
  function seek(index) {
    stop();
    show(index);
  }
  function animate(now) {
    if (!playing) return;
    const step = (1000 * dt) / Number($('rate').value);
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
    $('play').textContent = t('flight.pause');
    frame = requestAnimationFrame(animate);
  }
  function reset(end, initial = 0, autoplay = true) {
    clock.max = end;
    seek(initial);
    if (autoplay && !motion.matches) play();
  }
  $('play').onclick = () => (playing ? stop() : play());
  $('rate').onchange = () => {
    start = null;
  };
  clock.oninput = () => seek(clock.valueAsNumber);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  return { reset, seek };
}
