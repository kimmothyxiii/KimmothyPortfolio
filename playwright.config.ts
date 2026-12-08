/**
 * Configuración de Playwright (pruebas de navegador de tests/*.spec.ts).
 *
 * Qué hace: levanta el sitio ya construido (out/) con un servidor estático y corre las pruebas
 * en dos perfiles: escritorio (1440 px) y móvil (360 px).
 * Dónde se usa: npm test. Requiere haber corrido npm run build antes, porque sirve out/.
 * Ojo: channel: 'chrome' necesita Google Chrome instalado en el equipo; no usa el Chromium que trae Playwright.
 */
import { defineConfig, devices } from '@playwright/test';

// mismo puerto que `npm start` (8721) y distinto del de desarrollo (8720). Si ya hay un servidor ahí, Playwright lo reutiliza (ver reuseExistingServer).
const PORT = 8721;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  // las pruebas corren en paralelo entre archivos y dentro de cada archivo
  fullyParallel: true,
  // en CI (variable CI) falla si queda un test.only olvidado
  forbidOnly: !!process.env.CI,
  // en CI se reintenta una vez por si hay algo lento; en local no
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    channel: 'chrome',
    // guarda la traza solo cuando una prueba falla
    trace: 'retain-on-failure',
    // por defecto el movimiento va reducido: las pruebas leen el estado final sin esperar animaciones.
    // motion.spec.ts lo cambia a 'no-preference' para probar las entradas.
    reducedMotion: 'reduce',
  },
  webServer: {
    // sirve out/ en el puerto 8721; Playwright lo arranca y lo cierra solo
    command: `npx serve out -l ${PORT}`,
    url: BASE_URL,
    // si ya hay un servidor en ese puerto, lo usa en vez de arrancar otro
    reuseExistingServer: true,
    // tiempo máximo para que el servidor responda, en milisegundos
    timeout: 60_000,
  },
  projects: [
    // escritorio: corre todas las pruebas
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1440, height: 900 },
        permissions: ['clipboard-read', 'clipboard-write'],
      },
    },
    // móvil: solo las pruebas de carga y de desbordamiento horizontal (smoke, overflow).
    // Ancho de móvil (360 px) con Chrome de escritorio, sin emulación táctil.
    {
      name: 'mobile',
      testMatch: /(smoke|overflow)\.spec\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 360, height: 800 },
      },
    },
  ],
});
