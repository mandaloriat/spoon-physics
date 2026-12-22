import { expect, test } from '@playwright/test';

import { createServer } from 'node:http';
import { once } from 'node:events';

// Serve a real second origin. A mocked public URL cannot frame a loopback
// lab in browsers that enforce local network access controls.
async function publish(page, html) {
  const host = createServer((_, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<!doctype html><meta charset="utf-8"><body style="margin:0">' + html + '</body>');
  });
  host.listen(0, '127.0.0.1');
  await once(host, 'listening');
  try {
    await page.goto('http://localhost:' + host.address().port + '/figure');
    return page.frameLocator('iframe');
  } finally {
    host.close();
  }
}

test('copy the figure into another site, explore it and bring the selection into the lab', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  const calls = [];
  page.on('request', (req) => {
    if (req.method() !== 'GET' || req.url().includes('/api/')) calls.push(req.url());
  });
  await page.goto('/?lang=it&lab=heatsink&value=10');
  await page.locator('#publish').click();
  await expect(page.locator('#initial')).toHaveValue('10');
  await page.locator('#theme').selectOption('dark');
  await page.locator('#language').selectOption('en');
  const preview = page.frameLocator('iframe');
  await expect(preview.locator('#peak')).toHaveText('104.3 °C');
  await preview.locator('#fins').fill('11');
  await expect(preview.locator('#peak')).toHaveText('104.8 °C');
  await expect(page.locator('#initial')).toHaveValue('10');
  expect(await page.evaluate(() => localStorage.getItem('spoon-physics:lang'))).toBe('it');
  await page.locator('#copy-code').click();
  await expect(page.getByRole('status')).toHaveText('Codice copiato.');
  const html = await page.evaluate(() => navigator.clipboard.readText());
  expect(html).toBe(await page.locator('#markup').inputValue());
  const figure = await publish(page, html);
  await expect(figure.locator('#peak')).toHaveText('104.3 °C');
  await expect(figure.locator('html')).toHaveAttribute('lang', 'en');
  await expect(figure.locator('html')).toHaveCSS('color-scheme', 'dark');
  await expect(figure.locator('#curve circle')).toHaveCount(20);
  await expect(figure.locator('#curve circle').nth(9)).toHaveClass('selected');
  await figure.locator('#fins').press('End');
  await expect(figure.locator('#peak')).toHaveText('218.6 °C');
  await figure.locator('#fins').fill('16');
  await expect(figure.locator('#peak')).toHaveText('153.6 °C');
  await expect(figure.locator('#curve circle').nth(15)).toHaveClass('selected');
  expect(calls).toEqual([]);
  const next = page.waitForEvent('popup');
  await figure.locator('a').click();
  const lab = await next;
  await expect(lab).toHaveURL(/\/experiments\/heatsink\/\?lang=en&fins=16$/);
  await expect(lab.locator('#fins rect')).toHaveCount(16);
  await expect(lab.locator('#publish')).toHaveAttribute(
    'href',
    '/publish/heatsink/?lang=en&fins=16',
  );
});

for (const lang of ['en', 'it']) {
  for (const chart of [true, false]) {
    test(
      'published ' + lang + ' figure fits narrow and wide columns, graph ' + chart,
      async ({ page }) => {
        await page.goto('/publish/heatsink/?lang=' + lang);
        await page.locator('#initial').selectOption('1');
        await page.locator('#curve').setChecked(chart);
        const html = await page.locator('#markup').inputValue();
        const frame = await publish(page, html);
        await expect(frame.locator('#peak')).toHaveText(lang === 'it' ? '203,3 °C' : '203.3 °C');
        await expect(frame.locator('#series')).toBeVisible({ visible: chart });
        for (const width of [280, 320, 390, 580, 581, 720, 1050]) {
          await page.setViewportSize({ width, height: 790 });
          expect(
            await frame
              .locator('html')
              .evaluate((el) => [
                el.scrollWidth - el.clientWidth,
                el.scrollHeight - el.clientHeight,
              ]),
            'width ' + width,
          ).toEqual([0, 0]);
        }
      },
    );
  }
}

test('blocked clipboard and unavailable lesson data still offer a usable link', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/publish/heatsink/?lang=it&fins=22');
  await expect(page.locator('#initial')).toHaveValue('6');
  await page.locator('#copy-code').click();
  await expect(page.locator('#markup')).toBeFocused();
  expect(await page.locator('#markup').evaluate((el) => el.selectionEnd - el.selectionStart)).toBe(
    (await page.locator('#markup').inputValue()).length,
  );
  await page.route('**/assets/lessons.json', (r) => r.abort());
  await page.goto('/embed/heatsink/?fins=12&lang=it&theme=bogus');
  await expect(page.locator('#status')).toContainText('non disponibile');
  await expect(page.locator('#fins')).toBeHidden();
  await expect(page.locator('a')).toHaveAttribute(
    'href',
    new URL('/experiments/heatsink/?lang=it&fins=12', page.url()).href,
  );
});

test('the figure ignores unknown parameters and works with storage disabled', async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, key, {
        get() {
          throw new Error('disabled');
        },
      });
  });
  await page.goto('/embed/heatsink/?lang=constructor&theme=other&fins=7.5&power=90');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#peak')).toHaveText('124.8 °C');
  await expect(page.locator('header')).toContainText('30 W');
  await expect(page.locator('a')).toHaveAttribute(
    'href',
    new URL('/experiments/heatsink/?lang=en&fins=6', page.url()).href,
  );
});
