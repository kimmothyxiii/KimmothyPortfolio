/**
 * Prueba: movimiento del sitio con movimiento permitido.
 * Qué comprueba: las entradas al hacer scroll llegan a su estado final, el 3D del hero carga,
 * y navegar de ida y vuelta no produce errores de JavaScript.
 * Por qué: playwright.config.ts fuerza reducedMotion "reduce" para el resto de las pruebas.
 * Aquí se fuerza "no-preference" para probar la animación real. Las pruebas de movimiento
 * no ven el movimiento: solo comprueban el estado final y que no haya errores.
 */
import { test, expect } from '@playwright/test';
// anula reducedMotion del config: aquí el movimiento sí está permitido; ventana de escritorio
test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
// una prueba por página: la portada y un caso de proyecto
for (const path of ['/', '/proyectos/el-desvan/']) {
  // baja toda la página con la rueda y comprueba que ningún [data-reveal] quedó con opacidad distinta de 1
  test(`todo se revela al bajar en ${path}`, async ({ page }) => {
    // guarda errores de JavaScript y de consola para comprobar que no hay ninguno
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(path);
    // 12000 px en pasos de 500 px, con pausa para que el navegador alcance a revelar cada bloque
    for (let y = 0; y < 12000; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(120); }
    await page.waitForTimeout(1200);
    const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    expect(hidden).toBe(0);
    expect(errors).toEqual([]);
  });
}
// entrar por ancla (#habilidades): los tres primeros bloques [data-reveal] (título, frase e intro) deben verse sin hacer scroll
// Ojo: el título dice #proyectos pero la URL del test es /#habilidades.
test('ancla #proyectos muestra las tarjetas', async ({ page }) => {
  await page.goto('/#habilidades');
  await page.waitForTimeout(1500);
  const vis = await page.$$eval('#habilidades [data-reveal]', (els) => els.slice(0,3).map((e) => getComputedStyle(e).opacity));
  expect(vis.every((o) => o === '1')).toBe(true);
});
// espera a que el hero 3D marque data-ready (ya cargó Three.js), mueve el cursor y, si SHOT está definido,
// guarda una captura en esa ruta (uso: SHOT=ruta.png npx playwright test)
test('hero 3D listo y captura', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('[data-ready]', { timeout: 10000 });
  await page.mouse.move(1300, 150, { steps: 10 });
  await page.waitForTimeout(1500);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});
// inicio → proyecto → inicio: el 3D vuelve a cargar y no hay errores de JavaScript en el camino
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
