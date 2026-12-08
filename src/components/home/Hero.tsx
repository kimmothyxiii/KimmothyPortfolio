import { Fragment } from 'react';
import Link from 'next/link';
import { getProject } from '@/content/projects';
import { Magnetic } from '@/components/Magnetic';
import { HeroLogo } from './HeroLogo';
import styles from './Hero.module.css';

const TITLE = 'Diseño interfaces, sistemas y marcas';
// --i ordena la entrada: lugar 0, palabras del título 1-5, frase 6, línea 7, botones 8, cifras 9
const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

export function Hero() {
  const desvan = getProject('el-desvan');

  return (
    <section id="inicio" className={styles.hero}>
      <div className={styles.main}>
        <p className={`${styles.place} ${styles.in}`} style={at(0)}>Zacatecas, MX</p>
        <h1 className={styles.title}>
          {TITLE.split(' ').map((w, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className={styles.word} style={at(1 + i)}>{w}</span>
            </Fragment>
          ))}
        </h1>
        <p className={`${styles.line} ${styles.in}`} style={at(6)}>pensando en las personas.</p>
        <p className={`${styles.lead} ${styles.in}`} style={at(7)}>
          <strong className={styles.role}>Diseñador UI/UX.</strong> Último semestre de Ingeniería en Computación: diseño las interfaces que programo.
        </p>
        <div className={`${styles.actions} ${styles.in}`} style={at(8)}>
          {desvan && (
            <Magnetic>
              <Link className={`btn btn--light ${styles.primary}`} href={`/proyectos/${desvan.slug}/`}>
                Ver El Desván <span className={styles.time}>{desvan.readingTime}</span>
              </Link>
            </Magnetic>
          )}
          <a className={`btn ${styles.secondary}`} href="#proyectos">Todos los proyectos</a>
        </div>
        <dl className={`${styles.figures} ${styles.in}`} style={at(9)}>
        <div className={styles.figure}>
          <dt className={styles.num}>1</dt>
          <dd>cliente real, entregado y aprobado</dd>
        </div>
        <div className={styles.figure}>
          <dt className={styles.num}>4</dt>
          <dd>proyectos de diseño, 3 también programados</dd>
        </div>
        <div className={styles.figure}>
          <dt className={styles.num}>2</dt>
          <dd>estudios con personas en curso</dd>
        </div>
        </dl>
      </div>
      <HeroLogo />
    </section>
  );
}
