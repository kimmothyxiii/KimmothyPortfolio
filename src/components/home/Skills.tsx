'use client';

/**
 * Skills · sección "Habilidades" de la página de inicio
 *
 * Qué hace: explica qué decide Kim y qué hace la IA dentro de sus proyectos, con ejemplos reales,
 * y lista las herramientas que usa por área.
 * Dónde se usa: src/app/page.tsx, sección con id "habilidades".
 * Cómo funciona:
 *   - Todo el texto está en las constantes de este archivo (LO_DECIDO, LA_IA_ACELERA, HERRAMIENTAS).
 *   - Cada bloque lleva data-reveal y --i, igual que en las otras secciones (ver HowIWork.tsx).
 *   - Tiene 'use client', pero este componente no usa estado ni eventos: no lo necesita.
 * Ojo: los ejemplos de LA_IA_ACELERA son afirmaciones del sitio. Cada una tiene que poder comprobarse
 * con su proyecto (ver la regla de etiquetas en src/content/types.ts).
 */

import type { CSSProperties } from 'react';
import styles from './Skills.module.css';

// Lo que Kim decide y no delega. Lista simple: cada texto es una viñeta.
const LO_DECIDO = [
  'Qué problema resolver y para quién',
  'Las preguntas de cada entrevista y prueba',
  'La dirección de marca y cada decisión visual',
  'Qué se publica y qué se le muestra al cliente',
];

// Ejemplos de cómo la IA acelera el trabajo. who va en negrita y text es la descripción.
const LA_IA_ACELERA = [
  { who: 'El Desván:', text: 'una revisión de accesibilidad asistida encontró 15 problemas en la web. Los corregí uno por uno.' },
  { who: 'Este portfolio:', text: 'lo diseñé en Figma y lo programé con Claude Code. Revisé cada afirmación contra su fuente.' },
  { who: 'Reglas propias:', text: 'escribí guías de contraste, copy y anti-plantilla para que la IA no me devuelva diseño genérico.' },
  { who: 'Flujo por roles:', text: 'un modelo planea, otros construyen y otro revisa. Yo apruebo cada paso.' },
];

// Herramientas por área. term es el nombre del área (dt) y def la lista (dd).
const HERRAMIENTAS = [
  { term: 'Investigación', def: 'Pruebas de usabilidad moderadas, entrevistas, heurísticas de Nielsen, WCAG 2.1' },
  { term: 'Interfaces y sistemas', def: 'Figma con variables y componentes, tokens, prototipos navegables' },
  { term: 'Marca e impresión', def: 'Identidad, brand book, archivos CMYK con troquel' },
  { term: 'Código', def: 'HTML, CSS, React, Three.js, Claude Code, Lighthouse' },
];

// Pone la variable CSS --i en el estilo. React no la tipa, por eso el cast.
const at = (i: number) => ({ '--i': i }) as CSSProperties;

/** Sección "Habilidades". No recibe props. */
export function Skills() {
  return (
    <section id="habilidades" aria-labelledby="t-hab" className={styles.section}>
      <div className={styles.inner}>
        <h2 id="t-hab" className={styles.title} data-reveal>Habilidades</h2>
        {/* frase destacada en la fuente serif y cursiva */}
        <p className={styles.quote} data-reveal style={at(1)}>La creatividad es mía. La IA me da más tiempo para ella.</p>
        <p className={styles.intro} data-reveal style={at(2)}>Trabajo con IA todos los días, y por eso sé dónde ayuda y dónde no. Así se reparte el trabajo en mis proyectos.</p>

        {/* dos tarjetas lado a lado; se apilan si no caben (auto-fit en el CSS) */}
        <div className={styles.split}>
          <div className={`${styles.card}`} data-reveal style={at(0)}>
            <h3 className={styles.cardTitle}>Lo decido yo</h3>
            <p className={styles.cardSub}>Lo que necesita criterio y contacto con personas.</p>
            <ul className={styles.list}>
              {/* el texto es único en la lista, así que sirve como key */}
              {LO_DECIDO.map((item) => (
                <li key={item} className={styles.item}>{item}</li>
              ))}
            </ul>
          </div>
          {/* cardAlt: la segunda tarjeta lleva fondo de superficie; la primera queda con el fondo de la sección */}
          <div className={`${styles.card} ${styles.cardAlt}`} data-reveal style={at(1)}>
            <h3 className={styles.cardTitle}>La IA acelera</h3>
            <p className={styles.cardSub}>Ejemplos de mis proyectos, no promesas.</p>
            <ul className={styles.list}>
              {/* key: el nombre en negrita (who) es único */}
              {LA_IA_ACELERA.map((item) => (
                <li key={item.who} className={styles.item}>
                  <b>{item.who}</b> {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* dl: cada término (dt) con su definición (dd). Las herramientas aparecen en cuadrícula. */}
        <dl className={styles.tools}>
          {HERRAMIENTAS.map((t, i) => (
            <div key={t.term} data-reveal style={at(i)}>
              <dt className={styles.term}>{t.term}</dt>
              <dd className={styles.def}>{t.def}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
