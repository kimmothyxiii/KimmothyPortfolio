/**
 * Header · barra superior del sitio: marca, menú principal, CV y botón de copiar correo.
 *
 * Qué hace: muestra el logo con el nombre, los enlaces a las secciones de la portada
 * y dos acciones (descargar el CV en PDF y copiar el correo).
 * Dónde se usa: src/app/layout.tsx, en todas las páginas.
 * Cómo funciona:
 * - Es sticky (queda arriba al hacer scroll). HeaderHeight mide su altura real y la guarda en --header-h.
 * - Los enlaces "/#proyectos" etc. apuntan a secciones de la portada. Link de Next.js
 *   los trata como navegación interna.
 * - asset() antepone el basePath de GitHub Pages a las rutas de public/ (ver src/lib/asset).
 *
 * Ojo: el enlace "Contacto" va a "/#contacto", el id del Footer. En celular se oculta (ver Header.module.css).
 */

import Link from 'next/link';
import { CopyEmail } from './CopyEmail';
import { HeaderHeight } from './HeaderHeight';
import { CV } from '@/content/projects';
import styles from './Header.module.css';
import { asset } from '@/lib/asset';

/** Barra superior. No recibe props. */
export function Header() {
  return (
    <header className={styles.header}>
      {/* HeaderHeight no pinta nada visible: solo mide esta cabecera y escribe su altura. */}
      <HeaderHeight />
      <div className={`wrap ${styles.inner}`}>
        {/* Logo y nombre. alt="" porque el texto del nombre ya dice todo: el logo es decorativo. */}
        <Link href="/" className={styles.brand}>
          <img src={asset('/img/xiii-claro.svg')} alt="" width={34} height={25} />
          Alejandro Rincón
        </Link>
        {/* aria-label distingue esta navegación de otras que pueda haber en la página. */}
        <nav aria-label="Principal" className={styles.nav}>
          <Link href="/#proyectos">Proyectos</Link>
          <Link href="/#habilidades">Habilidades</Link>
          <Link href="/#como-trabajo">Cómo trabajo</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <div className={styles.actions}>
          {/* El CV en PDF se oculta hasta 1023 px (ver Header.module.css). */}
          <a className={`btn btn--s ${styles.cv}`} href={CV.es} download>CV en PDF</a>
          <CopyEmail />
        </div>
      </div>
    </header>
  );
}
