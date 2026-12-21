import { expect, test } from '@playwright/test';

test('explore locally, then check the selected angle with a single real job', async ({ page }) => {
  const submitted = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/api/v1/jobs'))
      submitted.push(request.postDataJSON());
  });
  await page.goto('/?lang=it');
  const angle = page.getByRole('slider', { name: 'Angolo d’attacco' });
  await expect(page.locator('#lift')).toHaveText('728 N/m');
  await angle.press('Home');
  await expect(page.locator('#lift')).toHaveText('-222 N/m');
  await angle.press('End');
  await expect(page.locator('#lift')).toHaveText(/^1[.]?199 N\/m$/);
  await angle.fill('4.6');
  await expect(page.locator('#lift')).toHaveText('799 N/m');
  const centrePixel = () =>
    page
      .locator('#wind-tunnel')
      .evaluate((el) => [...el.getContext('2d').getImageData(750, 140, 1, 1).data]);
  const speed = await centrePixel();
  await page.getByRole('button', { name: 'Pressione' }).click();
  await expect(page.locator('#legend')).toContainText('Cₚ');
  expect(await centrePixel()).not.toEqual(speed);

  await page.locator('#open-wing').click();
  await expect(page.locator('#param-alpha_deg')).toHaveValue('4.6');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  expect(submitted).toHaveLength(0);
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('< 0,001 N/m', { timeout: 60000 });
  expect(submitted).toHaveLength(1);
  expect(submitted[0].params.alpha_deg).toBe(4.6);
  await expect(page.locator('#kpis')).toContainText('799');
  await page.locator('#param-alpha_deg').fill('2');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toHaveText('Fatto.', { timeout: 60000 });
  expect(submitted).toHaveLength(2);
});

test('missing data leaves a usable page and an invalid angle cannot change the defaults', async ({
  page,
}) => {
  await page.route('**/assets/wing.bin', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#static-wing img')).toBeVisible();
  await expect(page.locator('#preview')).toBeHidden();
  await expect(page.locator('#open-wing')).toHaveAttribute('href', '/experiments/airfoil/');
  await page.goto('/experiments/airfoil/?alpha=18');
  await expect(page.locator('#param-alpha_deg')).toHaveValue('4');
});

for (const lang of ['en', 'it']) {
  test('the home fits a phone in ' + lang, async ({ page }) => {
    await page.goto('/?lang=' + lang);
    await expect(page.locator('#incidence')).toBeVisible();
    for (const width of [320, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const positions = await page
        .locator('.challenge')
        .evaluateAll((links) => links.map((a) => a.offsetTop));
      expect(new Set(positions).size).toBe(width < 640 ? 4 : width <= 1100 ? 2 : 1);
    }
  });
}

for (const name of ['airfoil', 'sensor']) {
  test(name + ' tool labels and drawing are visible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/experiments/' + name + '/?lang=it');
    await expect(page.locator('#run')).toBeEnabled();
    const labels = await page
      .locator('.workspace__toolbar button .tool__label')
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
    expect(labels.length).toBeGreaterThan(2);
    expect(Math.min(...labels)).toBeGreaterThan(10);
    const stage = await page.locator('#stage').boundingBox();
    const tools = await page.locator('.workspace__hud').boundingBox();
    expect(stage.y).toBeGreaterThanOrEqual(tools.y + tools.height);
    if (name === 'sensor') {
      const note = await page.locator('#section-note').boundingBox();
      expect(note.y).toBeGreaterThanOrEqual(stage.y + stage.height);
      const drawing = await page.locator('.overlay__region--core').boundingBox();
      expect(drawing.width).toBeGreaterThan(50);
    }
  });
}
