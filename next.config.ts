/**
 * Configuración de Next.js (se lee al ejecutar next build y next dev).
 *
 * Qué hace: indica a Next que el sitio es estático y dónde vive.
 * Dónde se usa: next build y next dev la leen automáticamente.
 * Ojo: cambiar esta configuración afecta a todo el build.
 */
import type { NextConfig } from 'next';

const config: NextConfig = {
  // export: genera HTML, CSS y JS estáticos en out/. No hay servidor de Node en producción.
  output: 'export',
  // GitHub Pages sirve el repo en /KimmothyPortfolio; el homelab, en la raíz (variable vacía).
  // || undefined: una cadena vacía cuenta como "sin basePath".
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Cada ruta termina en "/" y se genera como carpeta con index.html (proyectos/el-desvan/index.html).
  trailingSlash: true,
  // el optimizador de imágenes de Next necesita un servidor; con export no existe, así que se desactiva.
  images: { unoptimized: true },
  // React ejecuta efectos dos veces en desarrollo para detectar limpiezas que faltan. No afecta al build.
  reactStrictMode: true,
};

export default config;
