/**
 * Prueba: los PDF del CV (español e inglés) están publicados.
 * Qué comprueba: cada archivo responde 200 con tipo application/pdf.
 * Por qué: los enlaces del CV apuntan a public/cv/. Si el archivo falta o se sirve con otro tipo,
 * el enlace abre una página en blanco o una descarga rota.
 */
import { test, expect } from '@playwright/test';

test.describe('documentos', () => {
  // una prueba por CV: versión en español y en inglés
  for (const path of ['/cv/CV_Alejandro_Rincon_ES.pdf', '/cv/Resume_Alejandro_Rincon_EN.pdf']) {
    test(`${path} responde PDF`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/pdf');
    });
  }
});
