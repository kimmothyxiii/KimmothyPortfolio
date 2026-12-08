import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
for (const path of ['/', '/proyectos/el-desvan/']) {
  test(`todo se revela al bajar en ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(path);
    for (let y = 0; y < 12000; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(120); }
    await page.waitForTimeout(1200);
    const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    expect(hidden).toBe(0);
    expect(errors).toEqual([]);
  });
}
test('ancla #proyectos muestra las tarjetas', async ({ page }) => {
  await page.goto('/#habilidades');
  await page.waitForTimeout(1500);
  const vis = await page.$$eval('#habilidades [data-reveal]', (els) => els.slice(0,3).map((e) => getComputedStyle(e).opacity));
  expect(vis.every((o) => o === '1')).toBe(true);
});
test('hero 3D listo y captura', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('[data-ready]', { timeout: 10000 });
  await page.mouse.move(1300, 150, { steps: 10 });
  await page.waitForTimeout(1500);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});
test('ida y vuelta inicio → proyecto → inicio sin errores y con el 3D', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.mouse.move(900, 300);
  await page.waitForSelector('[data-ready]', { timeout: 10000 });
  await page.locator('#proyectos a[href="/proyectos/el-desvan/"]').first().click();
  await page.waitForURL('**/proyectos/el-desvan/');
  await page.getByRole('link', { name: 'Todos los proyectos' }).click();
  await page.waitForURL(/\/#proyectos$/);
  await page.mouse.move(800, 200);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForSelector('[data-ready]', { timeout: 10000 });
  expect(errors).toEqual([]);
});
