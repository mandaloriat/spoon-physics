import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('compare stiffness at fixed wind and carry an exact onset across languages', async ({
  page,
}) => {
  const calls = [];
  page.on('request', (r) => {
    if (r.method() !== 'GET' || r.url().includes('/api/')) calls.push(r.url());
  });
  await page.goto('/experiments/flutter/?lang=it&wind=45');
  const regime = page.locator('#state');
  await expect(page.locator('#threshold')).toHaveText('43,41 m/s');
  await expect(regime).toHaveAttribute('data-regime', 'unstable');
  await expect(page.locator('#limit')).toBeVisible();
  await page.locator('#stiffness').selectOption('1.2');
  await expect(page.locator('#speed')).toHaveText('45 m/s');
  await expect(page.locator('#threshold')).toHaveText('48,49 m/s');
  await expect(regime).toHaveAttribute('data-regime', 'stable');
  await expect(page.locator('#limit')).toBeHidden();
  await page.locator('#at').click();
  await expect(regime).toHaveAttribute('data-regime', 'neutral');
  await page.locator('#damping').selectOption('0.02');
  await page.locator('#initial').selectOption('2');
  await expect(page.locator('#speed')).toHaveText('49,41 m/s');
  await page.locator('.lang-switch a[lang="en"]').click();
  await expect(page.locator('#speed')).toHaveText('49.41 m/s');
  await expect(page.locator('#growth')).toHaveText('0.000 s⁻¹');
  await expect(page.locator('#pitch')).toHaveText('α = 2.00°');
  await page.locator('#above').click();
  await expect(regime).toHaveAttribute('data-regime', 'unstable');
  await page.locator('#below').click();
  await expect(regime).toHaveAttribute('data-regime', 'stable');
  await page.locator('#wind').press('End');
  await expect(page.locator('#speed')).toHaveText('50 m/s');
  expect(calls).toEqual([]);
});

test('scrub the trace, restart the wing and download the same physical time series', async ({
  page,
}) => {
  await page.goto('/experiments/flutter/?wind=onset&lang=en');
  const clock = page.locator('#clock');
  await expect(page.locator('#frequency')).toHaveText('4.10 Hz');
  await expect(clock).toHaveValue('0');
  const wing = page.locator('#wing');
  const before = await wing.getAttribute('transform');
  await clock.press('End');
  await expect(page.locator('#time')).toHaveText('6.00 s');
  await expect(wing).not.toHaveAttribute('transform', before);
  await page.locator('#play').click();
  await expect.poll(async () => Number(await clock.inputValue())).toBeLessThan(720);
  await page.locator('#reset').click();
  await expect(wing).toHaveAttribute('transform', before);
  const pending = page.waitForEvent('download');
  await page.locator('#csv').click();
  const csv = await readFile(await (await pending).path(), 'utf8');
  const lines = csv.trim().split(/\r?\n/);
  expect(lines).toHaveLength(722);
  expect(lines[0]).toContain('time_s,plunge_mm,pitch_deg,pitch_rate_deg_s');
  expect(lines[1].split(',').map(Number).slice(1)).toEqual([1, 0, 1, 0, 0, 1, 0]);
  expect(lines.at(-1).split(',')[4]).toBe('6');
});

test('home link and small screens keep controls and results accessible', async ({ page }) => {
  await page.goto('/?lang=it');
  await page.locator('a.advanced-lab[href="/experiments/flutter/"]').click();
  await expect(page.locator('#lab')).toBeVisible();
  await expect(page.locator('#speed')).toHaveText('45 m/s');
  await page.locator('#lab summary').click();
  await expect(page.locator('#pairs tr')).toHaveCount(2);
  for (const width of [320, 390, 815, 870, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('a damaged atlas shows a localised failure instead of invented results', async ({ page }) => {
  await page.route('**/atlas.bin', (r) => r.fulfill({ body: 'broken' }));
  await page.goto('/experiments/flutter/?lang=it');
  await expect(page.locator('#loading')).toContainText('Impossibile');
  await expect(page.locator('#lab')).toBeHidden();
});
