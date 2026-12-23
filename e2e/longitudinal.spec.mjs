import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const url = '/experiments/longitudinal/';
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('one manoeuvre, two timescales and a matched pitch damper comparison', async ({ page }) => {
  const calls = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/') || req.method() !== 'GET') calls.push(req.url());
  });
  await page.goto('/?lang=it');
  await page.locator('a.advanced-lab[href="/experiments/longitudinal/"]').click();
  await expect(page.locator('#peak')).toHaveText('7,46 °/s');
  await expect(page.locator('#excursion')).toHaveText('8,14 m');
  await page.locator('#command').selectOption('doublet');
  await expect(page.locator('#excursion')).toHaveText('1,32 m');
  await expect(page.locator('#peak')).toHaveText('10,82 °/s');
  await page.locator('#command').selectOption('pull');
  await expect(page.locator('#pairs tr').last()).toContainText('25,63 s');
  await expect(page.locator('#clock')).toHaveValue('0');
  await page.locator('#release').click();
  await expect(page.locator('#time')).toHaveText('0,60 s');
  await expect(page.locator('#pitch')).not.toHaveText('θ 0,00°');
  await page.locator('#toggle').click();
  await expect(page.locator('#peak')).toHaveText('5,33 °/s');
  await expect(page.locator('#comparison')).toContainText('28,7%');
  await expect(page.locator('#first polyline')).toHaveCount(2);
  await page.locator('#long').click();
  await expect(page.locator('#clock')).toHaveAttribute('max', '4000');
  await expect(page.locator('#firstLabel')).toContainText('quota');
  await expect(page.locator('#gain')).toHaveValue('0.06');
  await page.locator('#first').click();
  await expect(page.locator('#clock')).not.toHaveValue('0');
  await page.locator('#clock').press('End');
  await expect(page.locator('#time')).toHaveText('80,00 s');
  await page.locator('#play').click();
  await expect
    .poll(async () => Number(await page.locator('#clock').inputValue()))
    .toBeLessThan(4000);
  await page.locator('#toggle').click();
  await expect(page.locator('#first polyline')).toHaveCount(1);
  expect(calls).toEqual([]);
});

test('the language switch and CSV preserve the full doublet including release', async ({
  page,
}) => {
  await page.goto(url + '?lang=en&view=long&gain=0.03');
  await page.locator('#command').selectOption('doublet');
  await page.locator('#duration').selectOption('1.2');
  await page.locator('#amplitude').selectOption('0.5');
  await page.locator('.lang-switch a[lang="it"]').click();
  await expect(page.locator('#long')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#release').click();
  await expect(page.locator('#time')).toHaveText('2,40 s');
  const event = page.waitForEvent('download');
  await page.locator('#csv').click();
  const lines = (await readFile(await (await event).path(), 'utf8')).trim().split(/\r?\n/);
  expect(lines).toHaveLength(4002);
  expect(lines[0]).toContain('time_s,pilot_deg,elevator_deg');
  expect(lines[1].split(',').slice(0, 7)).toEqual([
    '0.03',
    'doublet',
    '1.2',
    '0.5',
    '0',
    '-0.5',
    '-0.5',
  ]);
  expect(lines[61].split(',')[5]).toBe('0.5');
  expect(lines[121].split(',')[5]).toBe('0');
  expect(lines.at(-1).split(',')[4]).toBe('80');
});

test('bad query parameters revert to trim test defaults and charts fit on phones', async ({
  page,
}) => {
  await page.goto(url + '?lang=it&gain=-1&duration=40&command=unknown&view=bad');
  await expect(page.locator('#peak')).toHaveText('7,46 °/s');
  await expect(page.locator('#short')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#command').selectOption('push');
  await page.locator('#release').click();
  await expect(page.locator('#pitch')).toContainText('-');
  for (const width of [320, 375, 600, 920, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('missing model cannot show placeholder measurements', async ({ page }) => {
  await page.route('**/flight.json', (r) => r.fulfill({ json: { cases: [] } }));
  await page.goto(url + '?lang=en');
  await expect(page.locator('#loading')).toContainText('unavailable');
  await expect(page.locator('#lab')).toBeHidden();
});
