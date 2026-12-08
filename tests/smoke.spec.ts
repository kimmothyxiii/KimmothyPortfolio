import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const PROJECT_PATHS = [
  '/proyectos/el-desvan/',
  '/proyectos/gymstars/',
  '/proyectos/menu-digital/',
  '/proyectos/kimmothyxiii/',
];
const ALL_PATHS = ['/', ...PROJECT_PATHS];

test.describe('smoke', () => {
  for (const path of ALL_PATHS) {
    test(`${path} responde 200 y tiene un solo h1`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
});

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
