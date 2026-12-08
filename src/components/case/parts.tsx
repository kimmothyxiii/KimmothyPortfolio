import type { ReactNode } from 'react';
import type { Evidence } from '@/content/types';
import { Tag } from '@/components/Tag';
import styles from './parts.module.css';
import { asset } from '@/lib/asset';

/** Un paso numerado del proceso. id debe coincidir con steps[].id. */
export function Step(props: { id: string; n: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={props.id} aria-labelledby={`h-${props.id}`} className={styles.step} data-reveal>
      <p className={styles.kicker}>{props.n} · {props.kicker}</p>
      <h2 id={`h-${props.id}`} className={styles.title}>{props.title}</h2>
      {props.children}
    </section>
  );
}

/** Afirmación con su origen. La lente atenúa las que no aplican. as='li' dentro de <ul>. */
export function Claim(props: { kind: Evidence; label?: string; as?: 'p' | 'li' | 'div'; children: ReactNode }) {
  const El = props.as ?? 'p';
  return (
    <El data-evidence={props.kind} className={styles.claim}>
      <Tag kind={props.kind} label={props.label} />
      {props.children}
    </El>
  );
}

/** Hueco honesto: algo pendiente o en curso, con borde punteado. */
export function Gap(props: { title?: string; label?: string; children: ReactNode }) {
  return (
    <div data-evidence="curso" className={styles.gap}>
      <Tag kind="curso" label={props.label} />
      {props.title ? <b>{props.title}</b> : null}
      {props.children}
    </div>
  );
}

/** Imagen con pie. eager: primera imagen de la portada (carga inmediata). phone: captura de celular, máximo 520 px de alto. */
export function Figure(props: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
  eager?: boolean;
  phone?: boolean;
}) {
  const figureClass = props.phone ? `${styles.figure} ${styles.phone}` : styles.figure;
  return (
    <figure className={figureClass} data-reveal>
      <img
        src={asset(props.src)}
        alt={props.alt}
        width={props.width}
        height={props.height}
        loading={props.eager ? 'eager' : 'lazy'}
        fetchPriority={props.eager ? 'high' : undefined}
      />
      {props.caption ? <figcaption>{props.caption}</figcaption> : null}
    </figure>
  );
}

/** Dos o tres figuras lado a lado (se apilan en celular). */
export function FigureRow(props: { children: ReactNode }) {
  return <div className={styles.row} data-reveal>{props.children}</div>;
}

/** Datos del proyecto: etiqueta y valor, en lista de definición sin sangría. */
export function Facts(props: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className={styles.facts}>
      {props.items.map((i) => (
        <div key={i.label} className={styles.fact}>
          <dt>{i.label}</dt>
          <dd>{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Cifras grandes. tone 'bad' = cifra mal medida (borde y texto de error). */
export function Numbers(props: { label: string; items: { value: string; text: string; tone?: 'bad' | 'good' }[] }) {
  return (
    <ul aria-label={props.label} className={styles.numbers}>
      {props.items.map((i) => (
        <li key={i.value + i.text} className={i.tone === 'bad' ? styles.numberBad : undefined}>
          <b className={i.tone === 'bad' ? styles.bad : undefined}>
            {i.value}
            {i.tone === 'bad' ? <span className="sr-only"> (mal medido)</span> : null}
          </b>
          <span>{i.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Nota final pequeña, sin etiqueta de origen. */
export function Note(props: { children: ReactNode }) {
  return <p className={styles.note}>{props.children}</p>;
}

/** Subtítulo dentro de un paso. */
export function Sub(props: { children: ReactNode }) {
  return <h3 className={styles.sub}>{props.children}</h3>;
}
