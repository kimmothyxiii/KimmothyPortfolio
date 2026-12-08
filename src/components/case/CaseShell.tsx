'use client';

/**
 * CaseShell · plantilla de la página de cada proyecto: barra superior, portada, índice de pasos,
 * lente de resaltado, barra de progreso y tarjetas finales.
 *
 * Qué hace: recibe los datos del proyecto y el contenido (children) y arma toda la página alrededor.
 * Dónde se usa: src/content/proyectos/*.tsx (cada proyecto exporta su página con este componente).
 * Cómo funciona:
 * - Es un componente de cliente ('use client') porque usa efectos, eventos y estado.
 * - El paso activo se detecta con IntersectionObserver: el paso que cruza la franja de lectura de la pantalla.
 * - La barra de progreso se mueve con transform en el DOM dentro de requestAnimationFrame, sin estado de React.
 * - La lente (Todo / Solo lo medido / Lo que falta probar) guarda su valor en data-lens del artículo.
 *   CSS atenúa lo que no corresponde.
 *
 * Ojo: el índice y la lente están dentro de un <details>. En pantallas de 900 px o más se abre solo (ver el efecto de mq).
 */

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { nextProject } from '@/content/projects';
import type { Project } from '@/content/types';
import styles from './CaseShell.module.css';

/** Un paso del índice: id es el id del HTML de la sección (Step), label es el nombre que se ve. */
export interface CaseStep { id: string; label: string }

/** Modo de la lente: qué se resalta en la página. */
type Lens = 'todo' | 'medido' | 'falta';

// Opciones de la lente. "key" es el valor que se guarda; "label" es el texto del botón.
const LENSES: { key: Lens; label: string }[] = [
  { key: 'todo', label: 'Todo el proyecto' },
  { key: 'medido', label: 'Solo lo medido' },
  { key: 'falta', label: 'Lo que falta probar' },
];

/**
 * Marco de la página del proyecto: barra, portada, índice, lente, progreso y tarjetas finales.
 * @param props.project - Datos del proyecto (nombre, número, color de fondo, fechas). Viene de src/content/projects.
 * @param props.summary - Las cuatro celdas del resumen: problema, papel, decisión clave y resultado.
 * @param props.steps - Pasos del índice, en el mismo orden que las secciones (Step) del contenido.
 * @param props.children - El contenido de la página (los Step y las piezas de parts.tsx).
 * @returns La página completa del proyecto.
 */
export function CaseShell(props: {
  project: Project;
  /** bajada de la portada, bajo el h1 */
  lede?: string;
  /** resumen en 4 celdas */
  summary: { problem: string; role: string; decision: ReactNode; result: ReactNode };
  steps: CaseStep[];
  children: ReactNode;
}): ReactNode {
  // Se sacan las props que se usan varias veces. children se usa directo en el JSX.
  const { project, summary, steps, lede } = props;
  // active: índice (base 0) del paso que está en la franja de lectura de la pantalla.
  const [active, setActive] = useState(0);
  // lens: modo de resaltado elegido en la lente.
  const [lens, setLens] = useState<Lens>('todo');
  // Refs a elementos del DOM: la barra de progreso y el <details> del índice.
  const fillRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // Paso activo: el que cruza la franja de lectura de la pantalla.
  // stepKey convierte la lista de ids en un texto ("a|b|c"). Así el efecto solo se vuelve a correr si cambian los pasos,
  // y no en cada render, porque un arreglo nuevo en cada render cambiaría la dependencia siempre.
  const stepKey = steps.map((s) => s.id).join('|');
  useEffect(() => {
    const ids = stepKey.split('|');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = ids.indexOf(e.target.id);
          if (i >= 0) setActive(i);
        }
      },
      // franja de 10 % de alto: recorta 35 % arriba y 55 % abajo, así queda activa entre el 35 % y el 45 % de la pantalla (algo arriba del centro). El paso que la cruza es el activo.
      { rootMargin: '-35% 0px -55% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [stepKey]);

  // Progreso de lectura: se pinta directo en el DOM dentro de rAF, sin estado de React.
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Desde 900 px el índice y la lente se muestran siempre (el details queda abierto).
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const sync = () => {
      if (mq.matches && detailsRef.current) detailsRef.current.open = true;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // current: el paso activo, para mostrarlo en la barra. next: el proyecto que sigue, para la tarjeta final.
  const current = steps[active];
  const next = nextProject(project.slug);

  return (
    // Este <div> es el contenedor de toda la página. No tiene clase: CSS apunta a sus hijos.
    <div>
      {/* Barra del caso: se queda pegada al bajar (sticky) desde 900 px. Contiene volver, miga de pan y el botón de contacto. */}
      <div className={styles.bar}>
        <div className={styles.barInner}>
          <Link className={styles.back} href="/#proyectos">
            <span aria-hidden="true">←</span> Todos los proyectos
          </Link>
          <p className={styles.crumb}>
            Proyecto {project.n} · {project.name}
            {current ? ` · ${current.label}` : ''}
          </p>
          <a className="btn btn--primary btn--s" href="#contacto">Hablemos de este proyecto</a>
        </div>
        <div className={styles.progress} aria-hidden="true">
          <div ref={fillRef} className={styles.progressFill} />
        </div>
      </div>

      {/* Portada: color de fondo del proyecto (project.tint), título y resumen en cuatro celdas. */}
      <section className={styles.hero} style={{ background: project.tint }}>
        <div className={styles.heroInner}>
          <p className={styles.kicker}>
            {project.kind} · {project.date} · {project.readingTime} de lectura
          </p>
          <h1 className={`display ${styles.title}`}>{project.name}</h1>
          {lede ? <p className={styles.lede}>{lede}</p> : null}
          <dl className={styles.summary}>
            <div className={styles.cell}>
              <dt>Problema</dt>
              <dd>{summary.problem}</dd>
            </div>
            <div className={styles.cell}>
              <dt>Mi papel</dt>
              <dd>{summary.role}</dd>
            </div>
            <div className={styles.cell}>
              <dt>Decisión clave</dt>
              <dd>{summary.decision}</dd>
            </div>
            <div className={styles.cell}>
              <dt>Resultado</dt>
              <dd>{summary.result}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* "light": clase global que pone el cuerpo en colores claros (paper). Por eso se usan las variables --paper-*. */}
      <div className={`light ${styles.body}`}>
        <div className={styles.grid}>
          {/* Columna izquierda: índice y lente. En celular va dentro de un <details> cerrado. */}
          <aside className={styles.aside}>
            <details ref={detailsRef} className={styles.panel}>
              <summary className={styles.toggle}>Pasos y filtros</summary>
              <nav aria-label="Pasos del proyecto">
                <ol className={styles.index}>
                  {steps.map((s, i) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} aria-current={i === active ? 'step' : undefined}>
                        <span className="sr-only">Paso {i + 1}: </span>
                        <span className={styles.num} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className={styles.lens}>
                <p id="lente-titulo" className={styles.lensTitle}>Resaltar</p>
                <div role="group" aria-labelledby="lente-titulo" className={styles.lensGroup}>
                  {LENSES.map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      className={styles.lensBtn}
                      aria-pressed={lens === l.key}
                      onClick={() => setLens(l.key)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </details>
          </aside>

          {/* Columna del contenido. data-lens guarda el modo de la lente: CSS lo lee para atenuar piezas. */}
          <article className={styles.article} data-lens={lens}>
            {props.children}
            {/* Tarjetas finales: el siguiente proyecto y un enlace de contacto. data-reveal las muestra al entrar. */}
            {/* style={{ '--i': n }} es un número por tarjeta: CSS lo usa para retrasar cada una (stagger). */}
            <nav aria-label="Más proyectos" className={styles.end}>
              <Link className={`${styles.endCard} ${styles.next}`} href={`/proyectos/${next.slug}/`} data-reveal style={{ '--i': 0 } as CSSProperties}>
                <span className={styles.label}>Siguiente proyecto · {next.readingTime}</span>
                <span className={styles.name}>
                  {next.name}
                  <span aria-hidden="true"> →</span>
                </span>
                <span className={styles.teaser}>{next.teaser}</span>
              </Link>
              <a className={`${styles.endCard} ${styles.ask}`} href="#contacto" data-reveal style={{ '--i': 1 } as CSSProperties}>
                <span className={styles.label}>¿Preguntas?</span>
                <span className={styles.name}>Escríbeme</span>
                <span className={styles.teaser}>Te lo cuento en 2 minutos.</span>
              </a>
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}
