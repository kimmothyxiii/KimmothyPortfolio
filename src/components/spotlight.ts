import type { PointerEvent as ReactPointerEvent } from 'react';

/**
 * Foco de luz que sigue al cursor. Escribe --mx y --my (px relativos al elemento)
 * directamente en el style, sin re-render. Lo pinta la clase .spot de motion.css.
 * El rect se mide al entrar (no en cada movimiento) y se agrupa por cuadro.
 */
const rects = new WeakMap<HTMLElement, DOMRect>();
let raf = 0;

export function spotlightEnter(e: ReactPointerEvent<HTMLElement>) {
  rects.set(e.currentTarget, e.currentTarget.getBoundingClientRect());
}

export function spotlightMove(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const x = e.clientX, y = e.clientY;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const r = rects.get(el) ?? el.getBoundingClientRect();
    el.style.setProperty('--mx', `${x - r.left}px`);
    el.style.setProperty('--my', `${y - r.top}px`);
  });
}
