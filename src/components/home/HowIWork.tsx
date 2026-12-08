/**
 * HowIWork · sección "Cómo trabajo"
 *
 * Qué hace: presenta cómo trabaja Kim. Tiene un texto de presentación, la leyenda de las tres
 * etiquetas de origen (Dato, Idea, En curso) y la lista de seis pasos de un proyecto.
 * Dónde se usa: src/app/page.tsx, sección con id "como-trabajo" (la página la alcanza con el menú).
 * Cómo funciona:
 *   - Es un componente de servidor: no tiene 'use client'. Solo muestra texto fijo.
 *   - Los textos de los pasos están en el array STEPS. Cambiar un paso aquí cambia la página.
 *   - Cada bloque lleva data-reveal: RevealRoot lo marca como revelado cuando entra en pantalla
 *     (ver src/components/RevealRoot.tsx). La variable --i da el retraso entre bloques.
 *   - La clase "light" (de globals.css) pone fondo y texto claros en la sección.
 * Ojo: el orden de los pasos y sus números ("1. Problema.") están escritos a mano en STEPS.
 */
import type { CSSProperties } from 'react';
import { Tag } from '@/components/Tag';
import styles from './HowIWork.module.css';

// Los seis pasos de cualquier proyecto. name va en negrita y note es la descripción corta.
const STEPS: { name: string; note: string }[] = [
  { name: '1. Problema.', note: 'Qué falla y para quién.' },
  { name: '2. Personas.', note: 'A quién afecta, sin personajes de stock.' },
  { name: '3. Investigación.', note: 'Lo que medí, leí o pregunté.' },
  { name: '4. Decisión.', note: 'Qué elegí y por qué.' },
  { name: '5. Prueba.', note: 'Con personas y con mediciones.' },
  { name: '6. Cambio.', note: 'El antes y el después.' },
];

// Pone la variable CSS --i en el estilo (React no la tipa; por eso el cast). Sirve para escalonar la entrada.
const at = (i: number) => ({ '--i': i }) as CSSProperties;

/** Sección "Cómo trabajo". No recibe props. */
export function HowIWork() {
  return (
    // aria-labelledby: el lector de pantalla usa el título h2 como nombre de la sección
    <section id="como-trabajo" aria-labelledby="t-como" className={`${styles.section} light`}>
      <div className={styles.inner}>
        {/* columna izquierda: presentación */}
        <div className={styles.about}>
          <h2 id="t-como" className={styles.title} data-reveal>Cómo trabajo</h2>
          <p className={styles.lead} data-reveal style={at(1)}>Soy Alejandro Rincón, Kim. Me interesa por qué alguien duda en una pantalla y qué haría que vuelva.</p>
          <p className={styles.note} data-reveal style={at(2)}>Antes de dibujar escribo el problema en una frase. Si no cabe, todavía no lo entiendo.</p>
        </div>

        {/* columna derecha: leyenda de etiquetas y pasos */}
        <div className={styles.process}>
          <p className={styles.legendIntro}>Cada proyecto marca de dónde sale lo que afirma:</p>
          <div className={styles.legend}>
            {/* sin prop label, Tag usa su nombre por defecto: Dato, Idea o En curso (ver Tag.tsx) */}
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
          {/* ol: lista ordenada. key={s.name} identifica cada paso para React; el nombre es único. */}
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
