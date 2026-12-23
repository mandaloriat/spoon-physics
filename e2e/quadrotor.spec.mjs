import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const url = '/experiments/quadrotor/';
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('compare all three strategies, reach the motor limit and recover by reducing bank', async ({
  page,
}) => {
  const requests = [];
  page.on('request', (req) => {
    if (req.method() !== 'GET' || req.url().includes('/api/')) requests.push(req.url());
  });
  await page.goto('/?lang=it');
  await page.locator('a.advanced-lab[href="/experiments/quadrotor/"]').click();
  await expect(page.locator('#clock')).toHaveValue('125');
  await expect(page.locator('#loss')).toHaveText('3,390 m');
  await expect(page.locator('#results tr')).toHaveCount(3);
  await expect(page.locator('#outcome')).toContainText('Oltre');
  await page.locator('#toggle').click();
  await expect(page.locator('#outcome')).toContainText('Entro');
  await expect(page.locator('#loss')).toHaveText('0,005 m');
  await page.locator('#heavy').click();
  await expect(page.locator('#comparison')).toContainText('28,0°');
  await expect(page.locator('#required')).toHaveText('23,05 N');
  await expect(page.locator('#results [aria-current]')).toContainText('Sì');
  await page.locator('#tilt').press('Home');
  await expect(page.locator('#loss')).toHaveText('0,000 m');
  await expect(page.locator('#outcome')).toContainText('Entro');
  expect(requests).toEqual([]);
});

test('share the disturbance with a learner in another language and export all six seconds', async ({
  page,
}) => {
  await page.goto(url + '?lang=it');
  await page.locator('#disturbance').click();
  await expect(page.locator('#loss')).toHaveText('2,532 m');
  await page.locator('#toggle').click();
  await page.locator('.lang-switch a[lang="en"]').click();
  await expect(page.locator('#loss')).toHaveText('0.108 m');
  await expect(page.locator('#mode')).toHaveValue('hold');
  await expect(page.locator('#outcome')).toContainText('Within');
  const event = page.waitForEvent('download');
  await page.locator('#csv').click();
  const rows = (await readFile(await (await event).path(), 'utf8'))
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(','));
  expect(rows).toHaveLength(602);
  expect(rows[1].slice(0, 6)).toEqual(['hold', '200', '20', '2', '2', '0']);
  expect(rows[101].at(-2)).toBe('2');
  expect(rows[151].at(-2)).toBe('0');
  expect(rows.at(-1)[5]).toBe('6');
});

test('scrub the real motion, seek on a chart, replay, and fit narrow displays', async ({
  page,
}) => {
  await page.goto(url + '?lang=it&tilt=39&payload=900&mode=bogus');
  await expect(page.locator('#tilt')).toHaveValue('25');
  await expect(page.locator('#payload')).toHaveValue('0');
  const clock = page.locator('#clock');
  const tilted = await page.locator('#vehicle').getAttribute('transform');
  await clock.press('Home');
  await expect(page.locator('#vehicle')).not.toHaveAttribute('transform', tilted);
  await page.locator('#tilted').click();
  await expect(page.locator('#vehicle')).toHaveAttribute('transform', tilted);
  await page.locator('#heightPlot').click();
  await expect(clock).not.toHaveValue('125');
  await clock.press('End');
  await expect(page.locator('#time')).toHaveText('6,00 s');
  await page.locator('#play').click();
  await expect.poll(async () => Number(await clock.inputValue())).toBeLessThan(600);
  await page.locator('#heavy').click();
  for (const width of [320, 375, 720, 930, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});
