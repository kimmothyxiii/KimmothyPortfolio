/**
 * case · punto de entrada de las piezas de página de proyecto.
 *
 * Qué hace: reúne en un solo import (`@/components/case`) el marco de página (CaseShell)
 * y las piezas de contenido (Step, Claim, Figure, etc.). El contenido de cada proyecto importa desde aquí.
 * Dónde se usa: src/content/proyectos/*.tsx.
 *
 * CONTRATO de la página de proyecto. Las firmas exportadas NO cambian:
 * el contenido (src/content/proyectos/*.tsx) se escribe contra ellas.
 * Implementación: CaseShell.tsx (cliente: barra, progreso, índice activo, lente)
 * y parts.tsx (piezas de contenido, sin estado).
 */
export { CaseShell } from './CaseShell';
export type { CaseStep } from './CaseShell';
export { Step, Claim, Gap, Figure, FigureRow, Facts, Numbers, Note, Sub } from './parts';
