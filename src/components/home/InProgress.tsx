'use client';

/**
 * InProgress · sección "En curso": los estudios que Kim está haciendo ahora
 *
 * Qué hace: muestra dos estudios con personas en curso, cada uno con su fecha, su meta y una barra
 * de avance. La barra y el contador salen de los campos done y total.
 * Dónde se usa: src/app/page.tsx, sección con id "en-curso".
 * Cómo funciona:
 *   - Tiene 'use client', pero no usa estado, efectos ni eventos: no lo necesita.
 *   - Cada estudio es un objeto del array STUDIES. Para actualizar el avance, cambia done.
 *   - La barra se pinta con la variable CSS --p (done / total). Ver InProgress.module.css.
 *   - Sin JS, la barra se ve en su valor final; con JS, se llena cuando la tarjeta se revela.
 * Ojo: done está en 0 porque todavía no hay sesiones hechas. No pongas cifras que no existan:
 * la regla del sitio es que cada dato tenga respaldo.
 */

import type { CSSProperties } from 'react';
import styles from './InProgress.module.css';

// Forma de cada estudio. id: identificador estable. total y done: avance. unit: la palabra que sigue al contador.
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

// Los dos estudios. Las fechas de resultados aún no existen, así que dicen "por confirmar".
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

/** Sección "En curso". No recibe props: los datos están en STUDIES. */
export function InProgress() {
  return (
    <section id="en-curso" aria-labelledby="t-curso" className={styles.section}>
      <div className={styles.inner}>
        <h2 id="t-curso" className={styles.title} data-reveal>En curso, diciembre de 2026</h2>
        {/* --i 1: la intro se revela después del título */}
        <p className={styles.intro} data-reveal style={{ '--i': 1 } as CSSProperties}>
          Cuando terminen, los resultados entran a su proyecto con el antes y el después.
        </p>
        <div className={styles.grid}>
          {/* --i empieza en 2 para que las tarjetas se revelen después de la intro. --p: avance de 0 a 1 para la barra. */}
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
              {/* role progressbar: lo anuncia un lector de pantalla como barra de avance con valor actual (aria-valuenow) y máximo */}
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
