/**
 * Footer · pie de página con la sección de contacto ("Hablemos.").
 *
 * Qué hace: muestra el título de contacto, tres botones (copiar correo, CV en español,
 * CV en inglés) y la línea legal con el nombre y la nota de permiso de El Desván.
 * Dónde se usa: src/app/layout.tsx, en todas las páginas.
 * Cómo funciona:
 * - El id="contacto" es el ancla de los enlaces "Contacto" del Header y de los botones "Escríbeme".
 * - Cada botón va dentro de Magnetic, que lo atrae un poco hacia el cursor en equipos con mouse.
 * - Los CV son archivos en public/cv/. download pide al navegador guardarlos en vez de abrirlos.
 *   CV.es y CV.en salen de src/content/projects.
 *
 * Ojo: el enlace de CV usa <a> y no el componente Link de Next.js, porque apunta a un archivo, no a una página.
 */

import { CopyEmail } from './CopyEmail';
import { Magnetic } from './Magnetic';
import { CV } from '@/content/projects';
import styles from './Footer.module.css';

/** Pie de página con los botones de contacto. No recibe props. */
export function Footer() {
  return (
    // <footer> es la sección de pie de página (landmark contentinfo para lectores de pantalla).
    <footer id="contacto" className={styles.footer}>
      {/* La clase "wrap" es un contenedor global que limita el ancho de la línea de texto (ver globals.css). */}
      <div className={`wrap ${styles.inner}`}>
        <h2 className={`serif ${styles.title}`}>Hablemos.</h2>
        <div className={styles.actions}>
          {/* Magnetic envuelve el botón: el movimiento se aplica al envoltorio, no al botón. */}
          <Magnetic>
            <CopyEmail label="Copiar mi correo" className="btn btn--primary" />
          </Magnetic>
          <Magnetic>
            {/* download sin valor: el navegador usa el nombre del archivo que dice la ruta. */}
            <a className="btn" href={CV.es} download>CV en español</a>
          </Magnetic>
          <Magnetic>
            {/* lang="en" avisa a los lectores de pantalla que el texto del enlace está en inglés. */}
            <a className="btn" href={CV.en} download lang="en">Résumé in English</a>
          </Magnetic>
        </div>
      </div>
      {/* Línea legal: autoría y aviso de permiso del caso de El Desván. */}
      <p className={`wrap ${styles.legal}`}>Alejandro Rincón Sandoval · 2026 · Trabajo de El Desván mostrado con permiso.</p>
    </footer>
  );
}
