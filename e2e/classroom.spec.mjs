import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('teach, reveal, compare, export and share without a server job', async ({ page, context }) => {
  const jobs = [];
  page.on('request', (req) => {
    if (req.method() === 'POST') jobs.push(req.url());
  });
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('/?lang=it');
  await page.locator('#class-mode').click();
  await page.locator('[data-topic=heatsink]').click();
  const dial = page.locator('#incidence');
  await expect(page.locator('#question')).toContainText('alette');
  await expect(page.locator('#lift')).toBeHidden();
  await expect(page.locator('#legend')).toBeHidden();
  for (const [x, y] of [
    ['16', '153,6 °C'],
    ['10', '104,3 °C'],
  ]) {
    await dial.fill(x);
    await expect(page.locator('#note')).toBeHidden();
    await expect(page.locator('#lift')).toHaveText('');
    await expect(page.locator('#notes')).toBeHidden();
    await page.locator('#reveal').click();
    await expect(page.locator('#lift')).toHaveText(y);
    await page.locator('#note').click();
    await expect(page.locator('#note')).toBeDisabled();
  }
  await expect(page.locator('#rows tr')).toHaveCount(2);
  await expect(page.locator('#plot circle')).toHaveCount(2);
  const event = page.waitForEvent('download');
  await page.locator('#csv').click();
  const csv = await readFile(await (await event).path(), 'utf8');
  expect(csv).toContain('10,104.258\r\n16,153.609');
  await page.locator('#copy').click();
  const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(link.searchParams.get('lab')).toBe('heatsink');
  expect(link.searchParams.get('class')).toBe('student');
  expect(link.searchParams.get('value')).toBe('10');
  const pupil = await context.newPage();
  await pupil.goto(link.toString());
  await expect(pupil.locator('#reveal')).toBeVisible();
  await expect(pupil.locator('#lift')).toBeHidden();
  await expect(pupil.locator('#teaching')).toBeHidden();
  await expect(pupil.locator('#key')).toHaveText('');
  await pupil.locator('#reveal').click();
  await expect(pupil.locator('#lift')).toHaveText('104,3 °C');
  await expect(pupil.locator('#rows tr')).toHaveCount(0);
  await pupil.close();
  await page.locator('#rows button').first().click();
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await expect(page.locator('#plot')).toBeHidden();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page.locator('#reveal')).toBeVisible();
  await page.locator('#reveal').click();
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await expect(page.locator('#lift')).toHaveText('104.3 °C');
  expect(jobs).toHaveLength(0);
});

for (const [lab, value, expected] of [
  ['truss', '4.5', '7.27 mm'],
  ['heatsink', '16', '153.6 °C'],
  ['sensor', '180', '18.19 pF'],
]) {
  test('pass the chosen ' + lab + ' design to the full solver', async ({ page }) => {
    await page.goto('/?lab=' + lab + '&value=' + value);
    await expect(page.locator('#lift')).toHaveText(expected);
    await page.locator('#open-wing').click();
    if (lab === 'truss')
      await expect(page.locator('#preset option:checked')).toContainText('4.5 m');
    const event = page.waitForRequest('**/api/v1/jobs');
    await page.locator('#run').click();
    const { geometry, params } = (await event).postDataJSON();
    if (lab === 'truss') expect(params.nodes[9][1]).toBe(4.5);
    if (lab === 'heatsink') expect(params.fin_count).toBe(16);
    if (lab === 'sensor') expect(geometry.regions[0].shape.points[0][1]).toBeCloseTo(0.00018, 8);
    await expect(page.locator('#status')).toContainText('Done.', { timeout: 60000 });
  });
}

for (const lang of ['en', 'it']) {
  test(
    'print four one-page worksheets without answers and fit a narrow screen in ' + lang,
    async ({ page }) => {
      await page.goto('/?class=1&lang=' + lang);
      await page.setViewportSize({ width: 320, height: 780 });
      for (const topic of ['airfoil', 'heatsink', 'sensor', 'truss']) {
        await page.locator('[data-topic=' + topic + ']').click();
        await expect(page.locator('#reveal')).toBeVisible();
        await page.locator('#teaching summary').click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(page.locator('#key')).toBeHidden();
        await expect(page.locator('#sheet')).toBeVisible();
        await expect(page.locator('#sheet tbody tr')).toHaveCount(5);
        await expect(page.locator('#sheet tbody td:nth-child(2)')).toHaveText(['', '', '', '', '']);
        const pdf = await page.pdf({ preferCSSPageSize: true });
        expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
        await page.emulateMedia({ media: 'screen' });
      }
    },
  );
}
