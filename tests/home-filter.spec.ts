import { test, expect } from '@playwright/test';

test.describe('inicio', () => {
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

  test('"Copiar correo" del encabezado muestra el aviso', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: 'Copiar correo' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Correo copiado' })).toContainText(
      'Correo copiado',
    );
  });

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
