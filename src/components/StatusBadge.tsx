/**
 * StatusBadge · etiqueta pequeña que muestra el estado de un proyecto (por ejemplo "Entregado" o "En desarrollo").
 *
 * Qué hace: pinta un <span> con el texto dado y el estilo que corresponde al estado.
 * Dónde se usa: home/Projects.tsx, en las tarjetas de proyecto de la portada.
 * Cómo funciona:
 * - El tipo Status viene de src/content/types.
 * - La clase CSS se busca con styles[...] usando el estado. La clase del CSS se llama `.en_uso` (con guion bajo),
 *   así que "en-uso" se convierte antes de buscarla en `styles`.
 *
 * Ojo: replace('-', '_') cambia solo el primer guion. Si un estado tuviera dos guiones, no encontraría su clase.
 */

import type { Status } from '@/content/types';
import styles from './StatusBadge.module.css';

/**
 * Etiqueta de estado.
 * @param status - Estado del proyecto. Decide el color y el borde.
 * @param label - Texto visible, ya traducido al español.
 */
export function StatusBadge({ status, label }: { status: Status; label: string }) {
  // Se unen dos clases: la base (.badge) y la de estado. Por ejemplo "badge desarrollo".
  return <span className={`${styles.badge} ${styles[status.replace('-', '_')]}`}>{label}</span>;
}
