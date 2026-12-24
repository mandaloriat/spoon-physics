import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('move the elastic axis, inspect a station and cross divergence', async ({ page }) => {
  await page.goto('/?lang=it');
  await page.locator('a[href="/experiments/divergence/"]').click();
  await page.locator('#run').click();
  await expect(page.locator('#critical')).toHaveText('60,6 m/s');
  await expect(page.locator('#tip')).toHaveText('1,93°');
  await page.locator('#station').press('Home');
  await expect(page.locator('#local')).toContainText('2,00°');
  const exporting = page.waitForEvent('download');
  await page.locator('#csv').click();
  const csv = await readFile(await (await exporting).path(), 'utf8');
  expect(csv.split('\n')).toHaveLength(50);
  await page.locator('#axis').fill('0.17');
  await expect(page.locator('#answer')).toBeHidden();
  await page.locator('#run').click();
  await expect(page.locator('#critical')).toHaveText('Assente');
  await expect(page.locator('#tip')).toHaveText('-0,61°');
  await page.locator('#reset').click();
  await page.locator('#speed').fill('70');
  await page.locator('#run').click();
  await expect(page.locator('#diagnosis')).toContainText('non ha un equilibrio stabile');
  await expect(page.locator('#tip')).toHaveText('—');
  await expect(page.locator('#probe')).toBeHidden();
  await expect(page.locator('#strength')).toBeHidden();
  await expect(page.locator('#field')).toBeVisible();
  await expect(page.locator('#elastic')).toBeHidden();
});

test('cambered tapered wing on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/experiments/divergence/?lang=en');
  await page.locator('#profile').selectOption({ label: 'NACA 2412' });
  await page.locator('#geometry summary').click();
  await page.locator('#taper').fill('0.6');
  await page.locator('#elements').fill('64');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('64 beam elements');
  await expect(page.locator('#verification')).not.toContainText('continuous beam');
  await expect(page.locator('#pressure polyline').last()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('returning visitors see translated labels with pre-divergence catalogues cached', async ({
  page,
}) => {
  await page.setViewportSize({ width: 342, height: 760 });
  // Old responses had no Cache-Control. Simulate a still-fresh copy at the
  // original URL, including English, which is the fallback for every language.
  await page.route(/\/shared\/strings\/(en|it)\.js$/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/\bdivergence: \{/, 'legacy: {');
    await route.fulfill({ response, body });
  });
  await page.goto('/?lang=it');
  const link = page.locator('a[href="/experiments/divergence/"]');
  await expect(link).toContainText('Divergenza torsionale');
  await link.click();
  await expect(page.locator('h1')).toHaveText('Quando l’ala va in divergenza?');
  await expect(page.locator('#run')).toHaveText('Calcola l’ala');
  await expect(page.locator('#primary')).toContainText('Asse elastico');
  await expect(page.locator('body')).not.toContainText('divergence.');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page.locator('h1')).toHaveText('When does the wing lose torsional stability?');
  await expect(page.locator('#run')).toHaveText('Solve wing');
  await expect(page.locator('body')).not.toContainText('divergence.');
});

test('gust, section probe and field readouts stay in step on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 760 });
  await page.goto('/experiments/divergence/?lang=it');
  await page.selectOption('#study', 'gust');
  await page.click('#run');
  await expect(page.locator('#playback')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('divergence.');
  await page.fill('#position', '0');
  await expect(page.locator('#station')).toHaveValue('0');
  await expect(page.locator('#cut')).toContainText('-86,63 MPa');
  const field = page.locator('#field');
  const pixels = () => field.evaluate((canvas) => canvas.toDataURL());
  const initial = await pixels();
  await page.click('#repeat .peak');
  await expect(page.locator('#playback .time')).toHaveText('0,242 s');
  await expect(page.locator('#cut')).toContainText('-149,15 MPa');
  await expect(page.locator('#motion')).toContainText('161,5 mm');
  expect((await pixels()) === initial).toBe(false);
  await field.hover({ position: { x: 50, y: 45 } });
  await expect(page.locator('#sample')).toContainText('Pa');
  await page.selectOption('#property', 'speed');
  await expect(page.locator('#mid')).toContainText('40,0 m/s');
  await page.selectOption('#property', 'pressure');
  await expect(page.locator('#mid')).toContainText('Pa');
  await page.selectOption('#quantity', 'tau');
  await expect(page.locator('#cut')).toContainText('MPa');
  await page.locator('#station').press('End');
  await expect(page.locator('#position')).toHaveValue('48');
  await expect(page.locator('#cut')).toContainText('0,00 MPa');
  await page.click('#playback .play');
  await expect(page.locator('#repeat .play')).toHaveText('Pausa');
  await page.fill('#repeat .timeline', '240');
  await expect(page.locator('#playback .time')).toHaveText('2,000 s');
  await expect(page.locator('#playback .play')).toHaveText('Avvia');
  for (const id of ['#field', '#stress'])
    expect((await page.locator(id).boundingBox()).width).toBeGreaterThan(280);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(342);
  const download = page.waitForEvent('download');
  await page.click('#csv');
  const rows = (await readFile(await (await download).path(), 'utf8')).split('\n');
  expect(rows).toHaveLength(1 + 49 * 241);
  expect(rows[0]).toContain('sigma_top_MPa,tau_MPa');
  expect(Number(rows[1 + 29 * 49].split(',')[12])).toBeCloseTo(-149.15, 2);
});
