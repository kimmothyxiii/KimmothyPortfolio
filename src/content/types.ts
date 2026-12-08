/**
 * types.ts · tipos de los datos de los proyectos
 *
 * Qué hace: define las formas de datos que usa el sitio para los proyectos: el proyecto en sí, su imagen de
 * portada, su estado, sus habilidades y el origen de cada afirmación (Dato, Idea o En curso).
 * Dónde se usa: projects.ts (la lista de proyectos), proyectos/*.tsx (los casos), components/home/Projects.tsx,
 * components/case/parts.tsx (Claim y Gap usan Evidence).
 *
 * Cómo añadir un proyecto nuevo (paso a paso):
 *   1. Elige un slug (en minúsculas, con guiones): por ejemplo "mi-proyecto". Es la ruta /proyectos/mi-proyecto/.
 *   2. Pon la portada en public/img/ (WebP). En projects.ts, su ruta empieza con /img/ y el tamaño va en width y height.
 *   3. Si el proyecto necesita un color nuevo, define una variable --p-<nombre> en src/app/globals.css
 *      y úsala en tint, por ejemplo 'var(--p-mi-proyecto)'.
 *   4. Agrega un objeto Project en el array de src/content/projects.ts. Todos los campos son obligatorios,
 *      salvo featured.
 *   5. Crea src/content/proyectos/mi-proyecto.tsx. Copia la estructura de un caso existente: CaseShell con
 *      summary, steps y los pasos (Step) con el mismo id que steps.
 *   6. Registra el archivo en src/content/proyectos/index.ts, en el objeto bodies, con el mismo slug.
 *   7. Revisa: npx tsc --noEmit (desde web/). Después, npm run build crea las páginas estáticas del proyecto.
 *
 * Ojo: el slug se escribe en cuatro lugares (projects.ts, index.ts, el archivo del caso y getProject('...')).
 * Si uno no coincide, la página responde 404 (notFound() se ejecuta durante el build).
 * Regla del sitio: cada afirmación de un caso lleva una etiqueta de origen (Evidence). Sin cifras inventadas.
 */

/** Habilidad del proyecto. Se usa para filtrar en la sección Proyectos. Los textos están en SKILL_LABELS (projects.ts). */
export type Skill = 'ux' | 'ui' | 'marca' | 'front';

/** Estado del proyecto. Cada uno tiene forma propia (no solo color). */
export type Status = 'entregado' | 'desarrollo' | 'prototipo' | 'en-uso';

/** Origen de una afirmación dentro de un proyecto. */
export type Evidence = 'dato' | 'idea' | 'curso';

/** Portada de un proyecto (imagen y texto alternativo). */
export interface ProjectImage {
  src: string; // ruta bajo /public, p. ej. /img/desvan-mock-menu.webp
  alt: string;
  width: number; // tamaño de la imagen original, para que el navegador reserve el espacio
  height: number;
  /** captura de celular: se muestra entera sobre el color del proyecto */
  phone?: boolean;
}

/** Un proyecto tal como lo muestra la sección Proyectos y el encabezado de su página. */
export interface Project {
  slug: string; // ruta: /proyectos/<slug>/
  n: string; // '01'
  name: string;
  kind: string; // 'Cliente real'
  date: string; // 'Oct.–nov. 2026'
  status: Status;
  statusLabel: string; // 'Entregado'
  skills: Skill[];
  /** color de proyecto (variable CSS), solo para fondos */
  tint: string; // 'var(--p-desvan)'
  readingTime: string; // '6 min'
  problem: string;
  role: string;
  /** en la tarjeta se muestra como "Resultado" si el estado es entregado o en-uso; si no, "Objetivo" */
  result: string;
  cover: ProjectImage;
  /** si es true, la tarjeta ocupa todo el ancho cuando el filtro es "Todos" */
  featured?: boolean;
  /** frase corta para la tarjeta "siguiente proyecto" */
  teaser: string;
}
