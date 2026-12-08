import type { Evidence } from '@/content/types';
import styles from './Tag.module.css';

const LABEL: Record<Evidence, string> = { dato: 'Dato', idea: 'Idea', curso: 'En curso' };

/** Etiqueta de origen de una afirmación. Forma distinta por tipo: sólida, contorno, punteada. */
export function Tag({ kind, label }: { kind: Evidence; label?: string }) {
  return <span className={`${styles.tag} ${styles[kind]}`}>{label ?? LABEL[kind]}</span>;
}
