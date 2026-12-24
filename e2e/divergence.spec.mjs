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
