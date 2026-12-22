import { mountChrome } from '/shared/components.js';
import EN from '/shared/strings/en.js';
import IT from '/shared/strings/it.js';
import { language, t } from '/shared/i18n.js';
import { trials, trialValue } from '/shared/trials.js';

mountChrome('publish');
const $ = (id) => document.getElementById(id);
const limits = trials.heatsink;
const message = document.querySelector('[role=status]');
for (let n = limits.min; n <= limits.max; n++) $('initial').add(new Option(String(n), String(n)));
$('initial').value = trialValue('heatsink') ?? limits.start;
$('language').value = language;

function render() {
  const url = new URL('/embed/heatsink/', location.origin);
  const curve = $('curve').checked;
  const lang = $('language').value;
  url.search = new URLSearchParams({
    lang,
    fins: $('initial').value,
    theme: $('theme').value,
    curve: curve ? '1' : '0',
  });
  const frame = document.createElement('iframe');
  frame.title = (lang === 'it' ? IT : EN).embed.title;
  frame.lang = lang;
  frame.src = url.href;
  frame.loading = 'lazy';
  frame.referrerPolicy = 'no-referrer';
  frame.height = curve ? '460' : '398';
  frame.style.cssText = 'width:100%;border:0;display:block';
  $('sample').replaceChildren(frame);
  $('direct').href = url.href;
  $('markup').value = frame.outerHTML;
  message.textContent = '';
}

document.querySelector('fieldset').addEventListener('change', render);
$('copy-code').onclick = async () => {
  const text = $('markup').value;
  try {
    await navigator.clipboard.writeText(text);
    if (text === $('markup').value) message.textContent = t('embed.copied');
  } catch {
    $('markup').focus();
    $('markup').select();
    message.textContent = t('embed.manual');
  }
};
render();
