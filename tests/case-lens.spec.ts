/**
 * Prueba: lente "Resaltar" de la página de proyecto (El Desván).
 * Qué comprueba: al activar "Solo lo medido", los bloques marcados como idea o curso se atenúan.
 * Por qué: la lente le deja al lector ver solo los datos medidos. Si la clase de atenuado
 * deja de aplicarse, el filtro parece activo pero no cambia nada.
 */
import { test, expect } from '@playwright/test';

test.describe('lente "Resaltar" en la página de proyecto', () => {
  // el botón queda marcado (aria-pressed) y al menos un bloque idea/curso baja su opacidad a menos de 0.5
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
