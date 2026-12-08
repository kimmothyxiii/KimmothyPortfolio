import type { CSSProperties } from 'react';
import { Tag } from '@/components/Tag';
import styles from './HowIWork.module.css';

const STEPS: { name: string; note: string }[] = [
  { name: '1. Problema.', note: 'Qué falla y para quién.' },
  { name: '2. Personas.', note: 'A quién afecta, sin personajes de stock.' },
  { name: '3. Investigación.', note: 'Lo que medí, leí o pregunté.' },
  { name: '4. Decisión.', note: 'Qué elegí y por qué.' },
  { name: '5. Prueba.', note: 'Con personas y con mediciones.' },
  { name: '6. Cambio.', note: 'El antes y el después.' },
];

const at = (i: number) => ({ '--i': i }) as CSSProperties;

export function HowIWork() {
  return (
    <section id="como-trabajo" aria-labelledby="t-como" className={`${styles.section} light`}>
      <div className={styles.inner}>
        <div className={styles.about}>
          <h2 id="t-como" className={styles.title} data-reveal>Cómo trabajo</h2>
          <p className={styles.lead} data-reveal style={at(1)}>Soy Alejandro Rincón, Kim. Me interesa por qué alguien duda en una pantalla y qué haría que vuelva.</p>
          <p className={styles.note} data-reveal style={at(2)}>Antes de dibujar escribo el problema en una frase. Si no cabe, todavía no lo entiendo.</p>
        </div>

        <div className={styles.process}>
          <p className={styles.legendIntro}>Cada proyecto marca de dónde sale lo que afirma:</p>
          <div className={styles.legend}>
            <div className={styles.legendItem} data-reveal style={at(0)}>
              <Tag kind="dato" />
              <p className={styles.legendText}>Medido, de archivo o dicho por el cliente.</p>
            </div>
            <div className={styles.legendItem} data-reveal style={at(1)}>
              <Tag kind="idea" />
              <p className={styles.legendText}>Lo que creo y todavía no he comprobado.</p>
            </div>
            <div className={styles.legendItem} data-reveal style={at(2)}>
              <Tag kind="curso" />
              <p className={styles.legendText}>Un estudio que estoy haciendo ahora.</p>
            </div>
          </div>
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.name} className={styles.step} data-reveal style={at(i)}>
                <b>{s.name}</b> <span className={styles.stepNote}>{s.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
