/**
 * Prueba: interacciones de la portada.
 * Qué comprueba: el filtro de proyectos, el botón de copiar correo y que los enlaces a proyectos funcionan.
 * Por qué: son las acciones que el visitante usa para orientarse; si fallan, la portada parece rota
 * sin dar error visible.
 */
import { test, expect } from '@playwright/test';

test.describe('inicio', () => {
  // el contador muestra "4 de 4" al inicio; al filtrar por Marca cambia y el botón queda marcado
  test('el filtro "Marca" cambia el contador y marca el botón', async ({ page }) => {
    await page.goto('/');
    const count = page.locator('[aria-live]', { hasText: 'de 4' }).first();
    await expect(count).toContainText('4 de 4');

    const marca = page.getByRole('button', { name: 'Marca', exact: true });
    await expect(marca).toHaveAttribute('aria-pressed', 'false');
    await marca.click();

    await expect(marca).toHaveAttribute('aria-pressed', 'true');
    await expect(count).not.toContainText('4 de 4');
  });

  // el botón del encabezado muestra el aviso de estado "Correo copiado"
  test('"Copiar correo" del encabezado muestra el aviso', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: 'Copiar correo' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Correo copiado' })).toContainText(
      'Correo copiado',
    );
  });

  // recoge cada enlace /proyectos/... de la portada (sin repetir) y pide cada uno: debe responder 200
  test('los enlaces internos a /proyectos/ resuelven 200', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('a[href^="/proyectos/"]')
      .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute('href') ?? ''))]);
    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.status(), `estado de ${href}`).toBe(200);
    }
  });
});
