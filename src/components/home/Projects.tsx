'use client';

/**
 * Projects · sección "Proyectos" de la página de inicio
 *
 * Qué hace: muestra los proyectos en dos vistas (Tarjetas y Lista) y los filtra por habilidad
 * (Investigación UX, Interfaces, Marca, Front-end). Cada proyecto lleva a su página de caso.
 * Dónde se usa: src/app/page.tsx, sección con id "proyectos". El botón "Todos los proyectos" del Hero apunta aquí.
 * Cómo funciona:
 *   - Los datos vienen de src/content/projects.ts. Aquí solo se muestran.
 *   - Estado: `filter` (qué habilidad está activa, o 'todos') y `view` (tarjetas o lista).
 *     Cuando cambia el estado, React vuelve a pintar esta sección.
 *   - shown: la lista de proyectos que pasa el filtro. Se calcula en cada pintado.
 *   - key={filter} en la cuadrícula: al cambiar el filtro, React destruye y vuelve a crear los elementos.
 *     Así la animación de entrada corre otra vez.
 *   - Tarjeta destacada (featured): ocupa el ancho completo, pero solo con el filtro "Todos".
 *   - Etiqueta de la fila de datos: "Resultado" solo si el proyecto está entregado o en uso.
 *     Si no, "Objetivo". Regla del sitio: no mostrar cifras que no existan.
 * Ojo: los hovers que mueven la tarjeta viven en Projects.module.css dentro de @media (hover: hover).
 */

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { projects, SKILL_LABELS } from '@/content/projects';
import type { Skill } from '@/content/types';
import { StatusBadge } from '@/components/StatusBadge';
import { spotlightEnter, spotlightMove } from '@/components/spotlight';
import styles from './Projects.module.css';
import { asset } from '@/lib/asset';

// 'todos' no es una habilidad: es el filtro que muestra todo. Skill es el tipo de las cuatro habilidades.
type Filter = 'todos' | Skill;
// 'rich' = tarjetas con portada; 'list' = filas compactas.
type View = 'rich' | 'list';

// Las claves de SKILL_LABELS en orden (ux, ui, marca, front). Object.keys devuelve strings; el cast las tipa como Skill.
const SKILLS = Object.keys(SKILL_LABELS) as Skill[];
// Los chips del filtro: primero "Todos" y luego una por habilidad.
const CHIPS: { key: Filter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  ...SKILLS.map((key) => ({ key, label: SKILL_LABELS[key] })),
];

/** Stagger máximo: 8 pasos de 60 ms. */
// Limita el retraso: a partir de la novena tarjeta, todas aparecen juntas (480 ms como máximo).
const stagger = (i: number) => ({ '--i': Math.min(i, 8) }) as CSSProperties;

/** Sección de proyectos. No recibe props: los proyectos vienen de src/content/projects.ts. */
export function Projects() {
  // useState devuelve [valor actual, función para cambiarlo]. Cambiarlo vuelve a pintar el componente.
  const [filter, setFilter] = useState<Filter>('todos');
  const [view, setView] = useState<View>('rich');

  // all: true si el filtro es "Todos". Lo usa la tarjeta destacada.
  const all = filter === 'todos';
  // active: la habilidad filtrada, o null si no hay filtro
  const active: Skill | null = filter === 'todos' ? null : filter;
  // filter(): se queda con los proyectos que no tienen filtro o que tienen esa habilidad en su lista skills
  const shown = projects.filter((p) => !active || p.skills.includes(active));

  return (
    <section id="proyectos" aria-labelledby="t-proyectos" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="t-proyectos" className={styles.title} data-reveal>Proyectos</h2>
          {/* role="group": agrupa los dos botones para el lector de pantalla */}
          <div role="group" aria-label="Vista" className={styles.views}>
            {/* aria-pressed: indica si el botón está activo (como un interruptor) */}
            <button
              type="button"
              aria-pressed={view === 'rich'}
              onClick={() => setView('rich')}
              className={`${styles.seg} ${view === 'rich' ? styles.segOn : ''}`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              aria-pressed={view === 'list'}
              onClick={() => setView('list')}
              className={`${styles.seg} ${view === 'list' ? styles.segOn : ''}`}
            >
              Lista
            </button>
          </div>
        </div>

        <div className={styles.filters}>
          <span id="t-filtro" className={styles.filterLabel}>Filtrar:</span>
          {/* aria-labelledby apunta al span "Filtrar:" para nombrar el grupo */}
          <div role="group" aria-labelledby="t-filtro" className={styles.chips}>
            {CHIPS.map((chip) => {
              const on = filter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setFilter(chip.key);
                  }}
                  className={`${styles.chip} ${on ? styles.chipOn : ''}`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
          {/* aria-live="polite": el lector de pantalla anuncia el conteo cuando cambia, sin interrumpir */}
          <span aria-live="polite" className={styles.count}>
            {shown.length} de {projects.length} proyectos
          </span>
        </div>

        {view === 'rich' ? (
          // key={filter}: React crea tarjetas nuevas. Nacen ocultas ([data-reveal]) y RevealRoot (MutationObserver) las revela, por eso la entrada corre otra vez.
          <div key={filter} className={styles.grid}>
            {shown.map((p, i) => {
              // wide: tarjeta destacada a ancho completo. Solo con el filtro "Todos".
              const wide = !!p.featured && all;
              // phone: la portada es una captura de celular (se muestra entera, sin recortar)
              const phone = !!p.cover.phone;
              return (
                // spot: efecto de foco que sigue al puntero (ver motion.css y spotlight.ts)
                <article
                  key={p.slug}
                  className={`${styles.card} ${wide ? styles.wide : ''} spot`}
                  data-reveal
                  style={{ ...stagger(i) }}
                  onPointerEnter={spotlightEnter}
                  onPointerMove={spotlightMove}
                >
                  <div
                    className={`${styles.media} ${wide ? styles.mediaWide : styles.mediaStd} ${phone ? styles.mediaPhone : ''}`}
                    style={{ background: p.tint }}
                  >
                    {/* loading="lazy": la imagen se descarga cuando está cerca de la pantalla */}
                    <img
                      className={phone ? styles.phoneImg : styles.coverImg}
                      src={asset(p.cover.src)}
                      alt={p.cover.alt}
                      width={p.cover.width}
                      height={p.cover.height}
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.body}>
                    <div className={styles.meta}>
                      <span>{p.kind}</span>
                      {/* aria-hidden: el punto medio es decoración; el lector no lo lee */}
                      <span aria-hidden="true">·</span>
                      <span>{p.date}</span>
                      <StatusBadge status={p.status} label={p.statusLabel} />
                    </div>
                    {/* el enlace cubre toda la tarjeta (ver .nameLink::after en el CSS) */}
                    <h3 className={styles.name}>
                      <Link href={`/proyectos/${p.slug}/`} className={styles.nameLink}>{p.name}</Link>
                    </h3>
                    <p className={styles.problem}>{p.problem}</p>
                    {/* dl: pares término (dt) y descripción (dd) */}
                    <dl className={styles.facts}>
                      <dt>Mi papel</dt>
                      <dd>{p.role}</dd>
                      {/* Regla: "Resultado" solo si ya se entregó o está en uso; si no, "Objetivo". */}
                      <dt>{p.status === 'entregado' || p.status === 'en-uso' ? 'Resultado' : 'Objetivo'}</dt>
                      <dd>{p.result}</dd>
                    </dl>
                    {/* aria-hidden: el texto repite el enlace de arriba; no se lee dos veces */}
                    <span className={styles.link} aria-hidden="true">
                      Ver el proyecto ({p.readingTime})
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          // vista de lista: una fila por proyecto. key={filter} vuelve a animar al cambiar el filtro.
          <ol key={filter} className={styles.list}>
            {shown.map((p, i) => (
              <li key={p.slug} className={styles.row} data-reveal style={{ ...stagger(i) }}>
                {/* punto de color del proyecto (decorativo) */}
                <span aria-hidden="true" className={styles.dot} style={{ background: p.tint }} />
                <h3 className={styles.listName}>
                  <Link href={`/proyectos/${p.slug}/`} className={styles.nameLink}>{p.name}</Link>
                </h3>
                <span className={styles.listProblem}>{p.problem}</span>
                <StatusBadge status={p.status} label={p.statusLabel} />
                <span className={styles.listLink} aria-hidden="true">Ver ({p.readingTime})</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
