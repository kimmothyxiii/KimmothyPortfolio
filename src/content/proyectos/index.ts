/**
 * proyectos/index.ts · mapa de slug a página de caso
 *
 * Qué hace: asocia cada slug de proyecto con la función que carga su página completa (el contenido del caso).
 * Dónde se usa: src/app/proyectos/[slug]/page.tsx, que busca el slug de la URL en este mapa.
 * Cómo funciona:
 *   - Cada valor es una función flecha que devuelve import('./<archivo>'). La carga es con `import()`, pero ocurre
 *     en el build (la página es de servidor). No ahorra descargas al visitante: ordena el código y deja cada caso en su archivo.
 *   - El archivo de cada caso exporta por defecto un componente (Body) que usa CaseShell.
 * Cómo añadir un caso: crea el archivo en esta carpeta y agrega una línea aquí con el mismo slug.
 *   Los pasos completos están en la cabecera de src/content/types.ts.
 * Ojo: si un slug de projects.ts no tiene entrada aquí, `notFound()` se ejecuta durante el build; revisa que ambos listados coincidan.
 */

import type { ComponentType } from 'react';

/** slug → contenido. Cada archivo exporta por defecto su página completa (usa CaseShell). */
// ComponentType: el tipo de un componente de React. La función devuelve una promesa con el módulo del caso.
export const bodies: Record<string, () => Promise<{ default: ComponentType }>> = {
  'el-desvan': () => import('./el-desvan'),
  gymstars: () => import('./gymstars'),
  'menu-digital': () => import('./menu-digital'),
  kimmothyxiii: () => import('./kimmothyxiii'),
};
