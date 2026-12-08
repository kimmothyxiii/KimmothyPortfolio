/**
 * Prueba: humo y accesibilidad básica.
 * Qué comprueba: cada página responde 200 y tiene un solo h1; y axe no encuentra fallos
 * de gravedad "serious" o "critical".
 * Por qué: son las comprobaciones mínimas antes de publicar. Un h1 repetido o una página rota
 * se detectan aquí antes de llegar a un visitante.
 */
import { test, expect } from '@playwright/test';
// analizador de accesibilidad axe (motor de reglas WCAG, usado por Playwright)
import AxeBuilder from '@axe-core/playwright';
// la portada y los cuatro proyectos
const PROJECT_PATHS = [
  '/proyectos/el-desvan/',
  '/proyectos/gymstars/',
  '/proyectos/menu-digital/',
  '/proyectos/kimmothyxiii/',
];
const ALL_PATHS = ['/', ...PROJECT_PATHS];

test.describe('smoke', () => {
  // un solo h1 por página: el título principal de la página, que lectores de pantalla usan como encabezado
  for (const path of ALL_PATHS) {
    test(`${path} responde 200 y tiene un solo h1`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
});

// axe: solo falla con violaciones "serious" o "critical". Las de menor gravedad no bloquean la prueba.
test.describe('accesibilidad (axe)', () => {
  for (const path of ALL_PATHS) {
    test(`${path} sin violaciones serias o críticas`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(
        blocking.map((v) => `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.length} nodos`),
      ).toEqual([]);
    });
  }
});
