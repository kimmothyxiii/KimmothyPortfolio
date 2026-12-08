import Link from 'next/link';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <section className="wrap section">
      <h1 className="display section-title">Esta página no existe</h1>
      <p className={`muted ${styles.text}`}>Puede que el enlace esté mal escrito.</p>
      <p className={styles.actions}><Link className="btn btn--light" href="/">Ir al inicio</Link></p>
    </section>
  );
}
