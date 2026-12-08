/**
 * Prefijo de ruta del sitio. Vacío en el homelab (se sirve en la raíz); en GitHub Pages es
 * "/KimmothyPortfolio". next/link y los archivos de _next lo ponen solos; las rutas escritas
 * a mano (imágenes de public/, PDF del CV) pasan por asset().
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const asset = (path: string) => (path.startsWith('/') ? `${BASE_PATH}${path}` : path);
