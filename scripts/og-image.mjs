/**
 * og-image · genera la imagen de vista previa del sitio (public/img/og-portada.jpg)
 *
 * Qué hace: abre el inicio en Chrome, espera a que el logo 3D esté listo y guarda una
 * captura de 1200 × 630 px (la medida que usan WhatsApp, LinkedIn, X y Facebook para la vista previa).
 * Dónde se usa: layout.tsx la declara en metadata.openGraph.images.
 * Cómo correrlo (desde web/):
 *   1. npm run build
 *   2. en otra terminal: npx serve out -l 8723
 *   3. node scripts/og-image.mjs
 * Ojo: para la captura se ocultan el header y las cifras, así el hero cabe entero.
 * La ventana es de 1600 × 840 a escala 0.75: el texto se ve igual que en escritorio y la imagen sale de 1200 × 630.
 */
import { chromium } from '@playwright/test';

const W = 1600, H = 840, SCALE = 0.75;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, reducedMotion: 'no-preference' });
await page.goto('http://localhost:8723/');
await page.addStyleTag({ content: 'header{display:none!important} dl[class*=figures]{display:none!important} section[class*=hero]{min-height:100vh!important}' });
// mover el puntero cuenta como interacción: HeroLogo carga three.js (ver HeroLogo.tsx)
await page.mouse.move(W * 0.7, H * 0.45);
await page.waitForSelector('[data-ready]', { timeout: 15000 });
await page.mouse.move(W * 0.62, H * 0.42, { steps: 10 });
await page.waitForTimeout(3000); // termina la entrada del logo (1.4 s) y el suavizado del puntero
await page.screenshot({ path: 'public/img/og-portada.jpg', type: 'jpeg', quality: 88 });
await browser.close();
console.log('Listo: public/img/og-portada.jpg');
