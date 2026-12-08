// Next 16 con `output: 'export'` guarda los segmentos de prefetch en carpetas
// (`__next.proyectos/$d$slug/__PAGE__.txt`), pero el cliente los pide con nombre plano
// (`__next.proyectos.$d$slug.__PAGE__.txt`) y el servidor estático devuelve 404.
// Este paso copia cada archivo a su nombre plano junto a la carpeta.
import { readdirSync, statSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
let copied = 0;

function filesUnder(dir, prefix) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const flat = `${prefix}.${name}`;
    if (statSync(p).isDirectory()) filesUnder(p, flat);
    else { copyFileSync(p, join(base, flat)); copied++; }
  }
}
let base = OUT;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) { base = dir; filesUnder(p, name); }
    else walk(p);
  }
}
walk(OUT);
console.log(`flatten-segments: ${copied} archivos`);
