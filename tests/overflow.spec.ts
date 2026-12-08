/**
 * Prueba: sin scroll horizontal en móvil (360 px).
 * Qué comprueba: en cada página, el ancho del documento no supera el ancho de la ventana.
 * Por qué: un bloque más ancho que la pantalla obliga a deslizar a los lados, y eso se nota como
 * un error de diseño en teléfonos.
 */
import { test, expect } from '@playwright/test';
// las mismas rutas que smoke.spec.ts: la portada y los cuatro proyectos
const PROJECT_PATHS = [
  '/proyectos/el-desvan/',
  '/proyectos/gymstars/',
  '/proyectos/menu-digital/',
  '/proyectos/kimmothyxiii/',
];
const ALL_PATHS = ['/', ...PROJECT_PATHS];

test.describe('sin scroll horizontal a 360 px', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  for (const path of ALL_PATHS) {
    test(`${path} no desborda el ancho`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(path);
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  }
});
