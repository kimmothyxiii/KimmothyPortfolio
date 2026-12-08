/**
 * Ayuda para rutas de archivos de public/ (imágenes, PDF del CV).
 *
 * Qué hace: antepone el prefijo del sitio a una ruta que empieza con "/".
 * Dónde se usa: layout.tsx (icono), y los componentes que muestran imágenes o enlazan PDF.
 *
 * Por qué existe: el sitio vive en dos lugares.
 * - Homelab: en la raíz del dominio. BASE_PATH vale "".
 * - GitHub Pages: en https://kimmothyxiii.github.io/KimmothyPortfolio/. BASE_PATH vale "/KimmothyPortfolio".
 * Next añade ese prefijo solo a next/link y a los archivos de _next. Las rutas escritas a mano
 * no, así que sin asset() la imagen pediría /img/... y daría 404 en GitHub Pages.
 *
 * Cómo funciona:
 * - NEXT_PUBLIC_BASE_PATH se lee al construir. Next la guarda dentro del código.
 * - ?? '' deja la cadena vacía si la variable no existe (caso del homelab).
 * - Las rutas que no empiezan con "/" (URLs completas, data:) se devuelven tal cual.
 * Ojo: no uses asset() en metadataBase ni en openGraph.images: Next ya une esas rutas con metadataBase.
 */

/** Prefijo de ruta del sitio: "" en el homelab, "/KimmothyPortfolio" en GitHub Pages. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Devuelve la ruta con el prefijo del sitio.
 * @param path ruta absoluta del sitio, por ejemplo "/img/xiii.svg"
 * @returns "/KimmothyPortfolio/img/xiii.svg" en GitHub Pages; "/img/xiii.svg" en el homelab
 */
export const asset = (path: string) => (path.startsWith('/') ? `${BASE_PATH}${path}` : path);
