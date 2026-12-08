'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { projects, SKILL_LABELS } from '@/content/projects';
import type { Skill } from '@/content/types';
import { StatusBadge } from '@/components/StatusBadge';
import { spotlightEnter, spotlightMove } from '@/components/spotlight';
import styles from './Projects.module.css';
import { asset } from '@/lib/asset';

type Filter = 'todos' | Skill;
type View = 'rich' | 'list';

const SKILLS = Object.keys(SKILL_LABELS) as Skill[];
const CHIPS: { key: Filter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  ...SKILLS.map((key) => ({ key, label: SKILL_LABELS[key] })),
];

/** Stagger máximo: 8 pasos de 60 ms. */
const stagger = (i: number) => ({ '--i': Math.min(i, 8) }) as CSSProperties;

export function Projects() {
  const [filter, setFilter] = useState<Filter>('todos');
  const [view, setView] = useState<View>('rich');

  const all = filter === 'todos';
  const active: Skill | null = filter === 'todos' ? null : filter;
  const shown = projects.filter((p) => !active || p.skills.includes(active));

  return (
    <section id="proyectos" aria-labelledby="t-proyectos" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="t-proyectos" className={styles.title} data-reveal>Proyectos</h2>
          <div role="group" aria-label="Vista" className={styles.views}>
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
          <span aria-live="polite" className={styles.count}>
            {shown.length} de {projects.length} proyectos
          </span>
        </div>

        {view === 'rich' ? (
          <div key={filter} className={styles.grid}>
            {shown.map((p, i) => {
              const wide = !!p.featured && all;
              const phone = !!p.cover.phone;
              return (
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
                      <span aria-hidden="true">·</span>
                      <span>{p.date}</span>
                      <StatusBadge status={p.status} label={p.statusLabel} />
                    </div>
                    <h3 className={styles.name}>
                      <Link href={`/proyectos/${p.slug}/`} className={styles.nameLink}>{p.name}</Link>
                    </h3>
                    <p className={styles.problem}>{p.problem}</p>
                    <dl className={styles.facts}>
                      <dt>Mi papel</dt>
                      <dd>{p.role}</dd>
                      <dt>{p.status === 'entregado' || p.status === 'en-uso' ? 'Resultado' : 'Objetivo'}</dt>
                      <dd>{p.result}</dd>
                    </dl>
                    <span className={styles.link} aria-hidden="true">
                      Ver el proyecto ({p.readingTime})
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <ol key={filter} className={styles.list}>
            {shown.map((p, i) => (
              <li key={p.slug} className={styles.row} data-reveal style={{ ...stagger(i) }}>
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
