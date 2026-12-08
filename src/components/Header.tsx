import Link from 'next/link';
import { CopyEmail } from './CopyEmail';
import { HeaderHeight } from './HeaderHeight';
import { CV } from '@/content/projects';
import styles from './Header.module.css';
import { asset } from '@/lib/asset';

export function Header() {
  return (
    <header className={styles.header}>
      <HeaderHeight />
      <div className={`wrap ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <img src={asset('/img/xiii-claro.svg')} alt="" width={34} height={25} />
          Alejandro Rincón
        </Link>
        <nav aria-label="Principal" className={styles.nav}>
          <Link href="/#proyectos">Proyectos</Link>
          <Link href="/#habilidades">Habilidades</Link>
          <Link href="/#como-trabajo">Cómo trabajo</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <div className={styles.actions}>
          <a className={`btn btn--s ${styles.cv}`} href={CV.es} download>CV en PDF</a>
          <CopyEmail />
        </div>
      </div>
    </header>
  );
}
