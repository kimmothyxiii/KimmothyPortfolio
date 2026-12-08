export type Skill = 'ux' | 'ui' | 'marca' | 'front';

/** Estado del proyecto. Cada uno tiene forma propia (no solo color). */
export type Status = 'entregado' | 'desarrollo' | 'prototipo' | 'en-uso';

/** Origen de una afirmación dentro de un proyecto. */
export type Evidence = 'dato' | 'idea' | 'curso';

export interface ProjectImage {
  src: string; // ruta bajo /public, p. ej. /img/desvan-mock-menu.webp
  alt: string;
  width: number;
  height: number;
  /** captura de celular: se muestra entera sobre el color del proyecto */
  phone?: boolean;
}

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
  result: string;
  cover: ProjectImage;
  featured?: boolean;
  /** frase corta para la tarjeta "siguiente proyecto" */
  teaser: string;
}
