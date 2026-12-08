import { CopyEmail } from './CopyEmail';
import { Magnetic } from './Magnetic';
import { CV } from '@/content/projects';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer id="contacto" className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <h2 className={`serif ${styles.title}`}>Hablemos.</h2>
        <div className={styles.actions}>
          <Magnetic>
            <CopyEmail label="Copiar mi correo" className="btn btn--primary" />
          </Magnetic>
          <Magnetic>
            <a className="btn" href={CV.es} download>CV en español</a>
          </Magnetic>
          <Magnetic>
            <a className="btn" href={CV.en} download lang="en">Résumé in English</a>
          </Magnetic>
        </div>
      </div>
      <p className={`wrap ${styles.legal}`}>Alejandro Rincón Sandoval · 2026 · Trabajo de El Desván mostrado con permiso.</p>
    </footer>
  );
}
