'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { nextProject } from '@/content/projects';
import type { Project } from '@/content/types';
import styles from './CaseShell.module.css';

export interface CaseStep { id: string; label: string }

type Lens = 'todo' | 'medido' | 'falta';

const LENSES: { key: Lens; label: string }[] = [
  { key: 'todo', label: 'Todo el proyecto' },
  { key: 'medido', label: 'Solo lo medido' },
  { key: 'falta', label: 'Lo que falta probar' },
];

/** Marco de la página: barra, portada, índice, lente, progreso y tarjetas finales. */
export function CaseShell(props: {
  project: Project;
  /** bajada de la portada, bajo el h1 */
  lede?: string;
  /** resumen en 4 celdas */
  summary: { problem: string; role: string; decision: ReactNode; result: ReactNode };
  steps: CaseStep[];
  children: ReactNode;
}): ReactNode {
  const { project, summary, steps, lede } = props;
  const [active, setActive] = useState(0);
  const [lens, setLens] = useState<Lens>('todo');
  const fillRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // Paso activo: el que cruza la franja central de la pantalla.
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

  const current = steps[active];
  const next = nextProject(project.slug);

  return (
    <div>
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

      <div className={`light ${styles.body}`}>
        <div className={styles.grid}>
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

          <article className={styles.article} data-lens={lens}>
            {props.children}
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
