/**
 * Página 404 · se muestra cuando la ruta no existe
 *
 * Qué hace: muestra un aviso y un botón para volver al inicio.
 * Dónde se usa: Next la usa para cualquier ruta desconocida. En el export estático genera 404.html.
 * Cómo funciona:
 * - Usa la clase global .wrap y .section (globals.css) y sus propios estilos de not-found.module.css.
 * - El enlace va con next/link, que añade el basePath solo.
 */
import Link from 'next/link';
import styles from './not-found.module.css';

/** Página de "no encontrado". No recibe props. */
export default function NotFound() {
  return (
    <section className="wrap section">
      <h1 className="display section-title">Esta página no existe</h1>
      <p className={`muted ${styles.text}`}>Puede que el enlace esté mal escrito.</p>
      <p className={styles.actions}><Link className="btn btn--light" href="/">Ir al inicio</Link></p>
    </section>
  );
}
