/**
 * spotlight · funciones para el brillo que sigue al cursor dentro de una tarjeta de proyecto.
 *
 * Qué hace: al mover el puntero sobre una tarjeta, escribe la posición del cursor en dos variables CSS
 * (--mx y --my). CSS pinta un degradado radial en esa posición.
 * Dónde se usa: home/Projects.tsx, en las tarjetas de proyecto (spotlightEnter al entrar, spotlightMove al moverse).
 * Cómo funciona:
 * - spotlightEnter mide la tarjeta una vez, al entrar, y guarda el rect en un WeakMap.
 * - spotlightMove calcula la posición relativa a la tarjeta y la escribe agrupada por cuadro (requestAnimationFrame).
 *
 * Ojo: la variable raf es una sola para todas las tarjetas. Si el puntero pasa de una tarjeta
 * a otra en el mismo cuadro, el cuadro pendiente de la primera se cancela.
 */

import type { PointerEvent as ReactPointerEvent } from 'react';

// rect de cada tarjeta, medido al entrar
// WeakMap: guarda el rect de cada tarjeta como clave. Si la tarjeta se quita del DOM, el dato se libera solo.
const rects = new WeakMap<HTMLElement, DOMRect>();
// Id del requestAnimationFrame pendiente. Sirve para cancelarlo si llega otro movimiento antes del cuadro.
let raf = 0;

/**
 * Al entrar el puntero en la tarjeta: mide y guarda su posición en pantalla.
 * Se guarda una sola vez, porque medir en cada movimiento obliga al navegador a recalcular el diseño.
 * @param e - Evento de puntero de React. currentTarget es la tarjeta.
 */
export function spotlightEnter(e: ReactPointerEvent<HTMLElement>) {
  rects.set(e.currentTarget, e.currentTarget.getBoundingClientRect());
}

/**
 * Al moverse el puntero: pide un cuadro de animación y escribe la posición relativa a la tarjeta.
 * @param e - Evento de puntero de React. clientX y clientY son la posición en la ventana.
 */
export function spotlightMove(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  // se copian las coordenadas porque el callback corre en el siguiente cuadro, no durante el evento
  const x = e.clientX, y = e.clientY;
  // Cancela el cuadro anterior y pide uno nuevo: varios movimientos en el mismo frame dan una sola escritura.
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    // Usa el rect guardado al entrar. Si no existe (por ejemplo, el puntero entró antes de montar), lo mide.
    const r = rects.get(el) ?? el.getBoundingClientRect();
    // Posición del cursor dentro de la tarjeta: coordenada de la ventana menos el borde de la tarjeta.
    el.style.setProperty('--mx', `${x - r.left}px`);
    el.style.setProperty('--my', `${y - r.top}px`);
  });
}
