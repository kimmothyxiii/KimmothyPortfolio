/**
 * Layout raíz · marco de todas las páginas
 *
 * Qué hace: define <html> y <body>, carga las fuentes, pone la metadata por defecto
 * (título, descripción, Open Graph) y añade el script que marca si hay JavaScript.
 * Dónde se usa: Next lo envuelve alrededor de cada página de src/app (inicio, proyectos, 404).
 * Cómo funciona:
 * - Es un Server Component: no lleva 'use client' y no puede usar hooks ni eventos.
 * - Header, Footer y RevealRoot viven aquí, así aparecen en todas las páginas sin repetirse.
 * - globals.css y motion.css se importan aquí; se cargan una vez para todo el sitio.
 * Ojo: el valor de metadataBase que empieza en http://localhost:8722 solo se usa si falta
 * NEXT_PUBLIC_SITE_URL. El workflow pages.yml la define al construir.
 */
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { RevealRoot } from '@/components/RevealRoot';
import './globals.css';
import './motion.css';
import { asset } from '@/lib/asset';

// --- Fuentes ---
// next/font/local toma los archivos .woff2 de src/app/fonts y los sirve desde este mismo sitio.
// Cada fuente crea una variable CSS (--f-...) que globals.css usa en sus tokens de tipografía.
// display: 'swap' muestra el texto con una fuente de respaldo mientras carga la real.
const dmSans = localFont({
  src: [
    { path: './fonts/dm-sans-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/dm-sans-latin-500-normal.woff2', weight: '500' },
    { path: './fonts/dm-sans-latin-600-normal.woff2', weight: '600' },
  ],
  variable: '--f-dm-sans',
  display: 'swap',
});
// Roboto Condensed 900: títulos (clase .display de globals.css)
const roboto = localFont({ src: './fonts/roboto-condensed-900-normal.woff2', weight: '900', variable: '--f-roboto-condensed', display: 'swap' });
// DM Serif Display en cursiva: clase .serif
const serif = localFont({ src: './fonts/dm-serif-display-400-italic.woff2', weight: '400', style: 'italic', variable: '--f-dm-serif', display: 'swap' });
// JetBrains Mono. preload: false: el navegador la descarga solo cuando una página la usa.
const mono = localFont({ src: './fonts/jetbrains-mono.woff2', variable: '--f-mono', display: 'swap', preload: false });

// --- Metadata por defecto ---
// Las páginas con título propio (proyectos) lo meten en `template`: "Proyecto · Alejandro Rincón".
// SITE_TITLE y SITE_DESCRIPTION se repiten en Open Graph para compartir el enlace.
const SITE_TITLE = 'Alejandro Rincón · Diseñador UI/UX';
const SITE_DESCRIPTION = 'Portfolio de Alejandro Rincón, diseñador UI/UX y estudiante de Ingeniería en Computación en Zacatecas: interfaces, sistemas y marcas. El Desván, Gymstars, un menú digital y KimmothyXIII.';

export const metadata: Metadata = {
  // dirección base para las URLs absolutas de la metadata (Open Graph, imágenes)
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:8722'),
  title: { default: SITE_TITLE, template: '%s · Alejandro Rincón' },
  description: SITE_DESCRIPTION,
  icons: { icon: asset('/img/xiii.svg') },
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // Next une esta ruta a metadataBase, que ya incluye el prefijo de GitHub Pages: va sin asset()
    images: [{ url: '/img/og-portada.jpg', width: 1200, height: 630, alt: 'Inicio del portafolio: «Diseño interfaces, sistemas y marcas» junto al logo XIII en 3D' }],
  },
  // X (Twitter) usa su propia etiqueta; summary_large_image muestra la imagen grande
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/img/og-portada.jpg'],
  },
};

/** Color de la barra del navegador en móvil. Coincide con --ink de globals.css. */
export const viewport: Viewport = { themeColor: '#0a0a0b' };

/**
 * Esqueleto de todas las páginas.
 * @param children contenido de la página actual (inicio, proyecto, 404)
 * @returns el documento completo: <html>, <body> y los componentes fijos
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  // lang: idioma del documento, lo usan lectores de pantalla y el traductor del navegador.
  // Las variables de fuente se pegan a <html> para que cualquier CSS las use.
  // suppressHydrationWarning: el script del <head> cambia la clase de <html> antes de que React hidrate.
  return (
    <html lang="es-MX" className={`${dmSans.variable} ${roboto.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* marca que hay JS antes de pintar: sin JS, nada queda oculto por las entradas.
            Si RevealRoot no marca window.__reveal a los 4 s, quita la clase: el contenido se muestra igual. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');setTimeout(function(){if(!window.__reveal)document.documentElement.classList.remove('js')},4000)" }} />
      </head>
      <body>
        {/* enlace para saltar el encabezado con teclado; se muestra solo al recibir foco (.skip) */}
        <a className="skip" href="#contenido">Ir al contenido</a>
        <Header />
        {/* id="contenido" es el destino del enlace de arriba */}
        <main id="contenido">{children}</main>
        <Footer />
        {/* sin salida visible: observa qué [data-reveal] entran en pantalla */}
        <RevealRoot />
      </body>
    </html>
  );
}
