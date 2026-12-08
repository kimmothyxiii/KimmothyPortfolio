/**
 * Aplana los archivos de prefetch de out/ después del build.
 *
 * Qué hace: copia cada archivo de los segmentos __next.* a un nombre plano con puntos,
 * por ejemplo out/__next.proyectos/$d$slug/__PAGE__.txt → out/__next.proyectos.$d$slug.__PAGE__.txt.
 * Dónde se usa: postbuild en package.json; se ejecuta solo después de npm run build.
 * Por qué existe: Next 16 con output: 'export' guarda esos segmentos en carpetas. El cliente pide
 * el nombre plano, y en un servidor estático esa ruta devuelve 404. En Linux los dos nombres ya
 * existen; en Windows, según la nota del proyecto, solo existe la versión en carpetas.
 * Ojo: el script no borra nada. Si cambian los nombres en Next, revisa esta lógica.
 */
import { readdirSync, statSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

// carpeta de salida de next build
const OUT = 'out';
// contador de archivos copiados, para el mensaje final
let copied = 0;

/**
 * Copia recursivamente los archivos de dir a base, con el nombre unido por puntos.
 * @param dir carpeta a recorrer
 * @param prefix nombre acumulado de las carpetas padre, unido con "."
 */
function filesUnder(dir, prefix) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const flat = `${prefix}.${name}`;
    if (statSync(p).isDirectory()) filesUnder(p, flat);
    else { copyFileSync(p, join(base, flat)); copied++; }
  }
}
// carpeta donde se escriben las copias: la que contiene cada segmento __next.*
let base = OUT;
/**
 * Busca las carpetas __next.* dentro de dir (en cualquier nivel) y las aplana.
 * No entra en las carpetas __next.* que encuentra: el recorrido de filesUnder ya cubre su contenido.
 * @param dir carpeta a revisar
 */
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) { base = dir; filesUnder(p, name); }
    else walk(p);
  }
}
// punto de entrada: recorre out/ y muestra cuántos archivos se copiaron
walk(OUT);
console.log(`flatten-segments: ${copied} archivos`);
