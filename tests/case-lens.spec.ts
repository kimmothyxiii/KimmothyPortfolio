import { test, expect } from '@playwright/test';

test.describe('lente "Resaltar" en la página de proyecto', () => {
  test('"Solo lo medido" atenúa los elementos de idea o curso', async ({ page }) => {
    await page.goto('/proyectos/el-desvan/');
    await page.getByRole('button', { name: 'Solo lo medido', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Solo lo medido', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await expect
      .poll(() =>
        page.evaluate(() => {
          const els = Array.from(
            document.querySelectorAll<HTMLElement>('[data-evidence="idea"], [data-evidence="curso"]'),
          );
          return els.some((el) => parseFloat(getComputedStyle(el).opacity) < 0.5);
        }),
        { timeout: 2000 },
      )
      .toBe(true);
  });
});
