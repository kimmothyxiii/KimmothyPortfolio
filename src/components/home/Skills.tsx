'use client';

import type { CSSProperties } from 'react';
import styles from './Skills.module.css';

const LO_DECIDO = [
  'Qué problema resolver y para quién',
  'Las preguntas de cada entrevista y prueba',
  'La dirección de marca y cada decisión visual',
  'Qué se publica y qué se le muestra al cliente',
];

const LA_IA_ACELERA = [
  { who: 'El Desván:', text: 'una revisión de accesibilidad asistida encontró 15 problemas en la web. Los corregí uno por uno.' },
  { who: 'Este portfolio:', text: 'lo diseñé en Figma y lo programé con Claude Code. Revisé cada afirmación contra su fuente.' },
  { who: 'Reglas propias:', text: 'escribí guías de contraste, copy y anti-plantilla para que la IA no me devuelva diseño genérico.' },
  { who: 'Flujo por roles:', text: 'un modelo planea, otros construyen y otro revisa. Yo apruebo cada paso.' },
];

const HERRAMIENTAS = [
  { term: 'Investigación', def: 'Pruebas de usabilidad moderadas, entrevistas, heurísticas de Nielsen, WCAG 2.1' },
  { term: 'Interfaces y sistemas', def: 'Figma con variables y componentes, tokens, prototipos navegables' },
  { term: 'Marca e impresión', def: 'Identidad, brand book, archivos CMYK con troquel' },
  { term: 'Código', def: 'HTML, CSS, React, Three.js, Claude Code, Lighthouse' },
];

const at = (i: number) => ({ '--i': i }) as CSSProperties;

export function Skills() {
  return (
    <section id="habilidades" aria-labelledby="t-hab" className={styles.section}>
      <div className={styles.inner}>
        <h2 id="t-hab" className={styles.title} data-reveal>Habilidades</h2>
        <p className={styles.quote} data-reveal style={at(1)}>La creatividad es mía. La IA me da más tiempo para ella.</p>
        <p className={styles.intro} data-reveal style={at(2)}>Trabajo con IA todos los días, y por eso sé dónde ayuda y dónde no. Así se reparte el trabajo en mis proyectos.</p>

        <div className={styles.split}>
          <div className={`${styles.card}`} data-reveal style={at(0)}>
            <h3 className={styles.cardTitle}>Lo decido yo</h3>
            <p className={styles.cardSub}>Lo que necesita criterio y contacto con personas.</p>
            <ul className={styles.list}>
              {LO_DECIDO.map((item) => (
                <li key={item} className={styles.item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={`${styles.card} ${styles.cardAlt}`} data-reveal style={at(1)}>
            <h3 className={styles.cardTitle}>La IA acelera</h3>
            <p className={styles.cardSub}>Ejemplos de mis proyectos, no promesas.</p>
            <ul className={styles.list}>
              {LA_IA_ACELERA.map((item) => (
                <li key={item.who} className={styles.item}>
                  <b>{item.who}</b> {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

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
