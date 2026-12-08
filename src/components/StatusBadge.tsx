import type { Status } from '@/content/types';
import styles from './StatusBadge.module.css';

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  return <span className={`${styles.badge} ${styles[status.replace('-', '_')]}`}>{label}</span>;
}
