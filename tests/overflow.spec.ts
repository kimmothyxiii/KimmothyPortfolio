import { test, expect } from '@playwright/test';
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
