/**
 * Hero · portada de la página de inicio
 *
 * Qué hace: muestra el puesto, la frase de presentación, dos botones y tres cifras.
 * A la derecha (en celular, abajo) está el logo XIII, que pinta HeroLogo.
 * Dónde se usa: src/app/page.tsx, primera sección de la página de inicio.
 * Cómo funciona:
 *   - Es un componente de servidor: no tiene 'use client' ni estado. HeroLogo y Magnetic, que usa dentro, sí son de cliente.
 *   - El título se parte en una palabra por <span> para que cada una entre por separado.
 *   - Cada elemento animado recibe la variable --i (su lugar en la secuencia de entrada).
 *     Hero.module.css la lee para retrasar la animación.
 * Ojo: los espacios entre palabras van fuera de los spans. Dentro de un span con display: inline-block
 * las palabras se pegaban.
 * Ojo: las cifras (1, 4 y 2) están escritas a mano en el JSX. Si cambia un proyecto, actualízalas aquí.
 */
import { Fragment } from 'react';
import Link from 'next/link';
import { getProject } from '@/content/projects';
import { Magnetic } from '@/components/Magnetic';
import { HeroLogo } from './HeroLogo';
import styles from './Hero.module.css';

const TITLE = 'Diseño interfaces, sistemas y marcas';
// --i ordena la entrada: lugar 0, palabras del título 1-5, frase 6, línea 7, botones 8, cifras 9
// React no acepta variables CSS (--i) en el tipo de style, por eso el cast a CSSProperties.
/** Devuelve el estilo inline con la variable --i. */
const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

/** Portada. No recibe props: los textos y las cifras están en este archivo. */
export function Hero() {
  // el botón principal lleva al caso de El Desván; si el proyecto no existe, el botón no se pinta
  const desvan = getProject('el-desvan');

  return (
    <section id="inicio" className={styles.hero}>
      <div className={styles.main}>
        <p className={`${styles.place} ${styles.in}`} style={at(0)}>Zacatecas, MX</p>
        {/* cada palabra va en su span para animarla; los espacios van fuera (ver cabecera) */}
        <h1 className={styles.title}>
          {/* Fragment agrupa sin añadir un elemento al HTML. key={i} identifica cada elemento de la lista. */}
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
            // Magnetic envuelve el botón (ver src/components/Magnetic.tsx)
            <Magnetic>
              <Link className={`btn btn--light ${styles.primary}`} href={`/proyectos/${desvan.slug}/`}>
                Ver El Desván <span className={styles.time}>{desvan.readingTime}</span>
              </Link>
            </Magnetic>
          )}
          {/* ancla a la sección de proyectos de esta misma página */}
          <a className={`btn ${styles.secondary}`} href="#proyectos">Todos los proyectos</a>
        </div>
        {/* lista de definiciones: dt es el término (el número) y dd su descripción */}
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
      {/* logo 3D a la derecha; HeroLogo muestra un SVG plano hasta que three.js carga */}
      <HeroLogo />
    </section>
  );
}
