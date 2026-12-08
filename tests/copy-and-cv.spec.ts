import { test, expect } from '@playwright/test';

test.describe('documentos', () => {
  for (const path of ['/cv/CV_Alejandro_Rincon_ES.pdf', '/cv/Resume_Alejandro_Rincon_EN.pdf']) {
    test(`${path} responde PDF`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/pdf');
    });
  }
});
