'use client';

import type { CSSProperties } from 'react';
import styles from './InProgress.module.css';

type Study = {
  id: string;
  label: string;
  date: string;
  title: string;
  body: string;
  progressLabel: string;
  total: number;
  done: number;
  unit: string;
};

const STUDIES: Study[] = [
  {
    id: 'desvan',
    label: 'El Desván · prueba de usabilidad',
    date: 'Fecha de resultados por confirmar',
    title: '5 personas, 3 tareas',
    body: 'Encontrar algo en la carta, saber si está abierto y llegar al local.',
    progressLabel: 'Sesiones hechas',
    total: 5,
    done: 0,
    unit: 'sesiones',
  },
  {
    id: 'gymstars',
    label: 'Gymstars · entrevistas',
    date: 'Fecha de resultados por confirmar',
    title: 'Por qué la gente deja el gym',
    body: '15 minutos por persona. Sale una persona, un flujo y una decisión.',
    progressLabel: 'Entrevistas hechas',
    total: 3,
    done: 0,
    unit: 'entrevistas (mínimo)',
  },
];

export function InProgress() {
  return (
    <section id="en-curso" aria-labelledby="t-curso" className={styles.section}>
      <div className={styles.inner}>
        <h2 id="t-curso" className={styles.title} data-reveal>En curso, diciembre de 2026</h2>
        <p className={styles.intro} data-reveal style={{ '--i': 1 } as CSSProperties}>
          Cuando terminen, los resultados entran a su proyecto con el antes y el después.
        </p>
        <div className={styles.grid}>
          {STUDIES.map((s, i) => (
            <div
              key={s.id}
              className={`${styles.study}`}
              data-reveal
              style={{ '--i': i + 2, '--p': s.done / s.total } as CSSProperties}
             
            >
              <div className={styles.meta}>
                <span>{s.label}</span>
                <span>{s.date}</span>
              </div>
              <h3 className={styles.studyTitle}>{s.title}</h3>
              <p className={styles.body}>{s.body}</p>
              <div
                role="progressbar"
                aria-label={s.progressLabel}
                aria-valuemin={0}
                aria-valuemax={s.total}
                aria-valuenow={s.done}
                className={styles.track}
              >
                <div className={styles.fill} />
              </div>
              <p className={styles.count}>
                {s.done} de {s.total} {s.unit}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
