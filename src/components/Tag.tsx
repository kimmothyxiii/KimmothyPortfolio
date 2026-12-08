/**
 * Tag · etiqueta que indica de dónde viene una afirmación: Dato, Idea o En curso.
 *
 * Qué hace: pinta una etiqueta corta antes de una afirmación. Cada tipo tiene una forma distinta
 * para que se distinga sin depender solo del color.
 * Dónde se usa: case/parts.tsx (Claim y Gap) en las páginas de proyecto, y home/HowIWork.tsx.
 * Cómo funciona:
 * - kind decide el estilo (clase .dato, .idea o .curso de Tag.module.css).
 * - Si se pasa label, se muestra ese texto; si no, se usa el texto por defecto de LABEL.
 *
 * Ojo: 'idea' se muestra como "Idea" (antes se llamaba "Hipótesis"; ver BLUEPRINT.md). Si ves "Hipótesis"
 * en otro documento, es el nombre viejo.
 */

import type { Evidence } from '@/content/types';
import styles from './Tag.module.css';

// Texto por defecto de cada tipo de origen. Record<Evidence, string> obliga a tener una entrada por cada valor de Evidence.
const LABEL: Record<Evidence, string> = { dato: 'Dato', idea: 'Idea', curso: 'En curso' };

/**
 * Etiqueta de origen de una afirmación. Forma distinta por tipo: sólida, contorno, punteada.
 * @param kind - Tipo de origen: 'dato', 'idea' o 'curso'. Elige el estilo.
 * @param label - Texto propio. Si no se pasa, se usa el de LABEL.
 */
export function Tag({ kind, label }: { kind: Evidence; label?: string }) {
  // "label ?? LABEL[kind]": usa label si existe; si es undefined o null, usa el texto por defecto.
  return <span className={`${styles.tag} ${styles[kind]}`}>{label ?? LABEL[kind]}</span>;
}
