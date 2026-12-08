'use client';

/**
 * Magnetic · envoltorio que atrae un botón hacia el cursor, como un imán.
 *
 * Qué hace: mientras el cursor está encima, el botón se desplaza unos pocos píxeles
 * hacia él. Al salir, vuelve a su lugar.
 * Dónde se usa: Footer.tsx (los tres botones de contacto) y home/Hero.tsx.
 * Cómo funciona:
 * - Solo actúa con puntero fino (mouse) y sin "reducir movimiento" (prefers-reduced-motion).
 *   En celular no hace nada.
 * - El centro del botón se mide una sola vez, al entrar el cursor. Medirlo en cada movimiento
 *   hace que el botón salte, porque la medida cambia mientras el propio botón se mueve.
 * - El movimiento se aplica con style.transform directo en el DOM, sin re-render de React.
 * - Los cambios de "fino" o "reducir movimiento" (matchMedia) se escuchan y el efecto se
 *   activa o desactiva sin recargar la página.
 *
 * Ojo: al terminar de regresar se borra el transform (ver onLeave), para que el envoltorio no conserve un transform
 * aunque valga 0 (un transform crea un bloque de referencia para hijos `position: fixed`).
 */

import { useEffect, useRef, type ReactNode } from 'react';

/** strength: px máximos de desplazamiento. className: clases del envoltorio. */
type Props = { children: ReactNode; strength?: number; className?: string };

// Limita un valor al rango de -1 a 1. Así el desplazamiento nunca pasa de "strength".
const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/**
 * Envuelve un botón y lo atrae un poco hacia el cursor (máximo `strength` px).
 * Solo con puntero fino y sin "reducir movimiento"; si no, no hace nada.
 * No usa dependencias: mueve el envoltorio directo en el DOM, sin re-render por cada movimiento.
 * @param strength - Desplazamiento máximo en px. Por defecto 6.
 */
export function Magnetic({ children, strength = 6, className }: Props) {
  // ref apunta al <span> envoltorio para cambiar su estilo sin pasar por React.
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // matchMedia consulta una condición del sistema. "hover: hover" y "pointer: fine" indican mouse.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    // "prefers-reduced-motion" es la preferencia del sistema para quitar animaciones.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    // pos: desplazamiento actual aplicado al botón, en px.
    let pos = { x: 0, y: 0 };
    // attached: si los escuchadores de puntero están puestos en el elemento.
    let attached = false;
    // Temporizador que borra el transform al terminar de regresar.
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    // Aplica el desplazamiento. translate3d usa la GPU, lo que hace el movimiento más fluido.
    function place(x: number, y: number) {
      pos = { x, y };
      el!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    // el centro se mide una vez al entrar: medirlo a media transición hace vibrar el botón
    // box guarda el centro sin desplazar (cx, cy), la mitad del ancho y alto (hw, hh).
    // Se resta pos porque el rect medido ya incluye el desplazamiento actual.
    let box = { cx: 0, cy: 0, hw: 1, hh: 1 };
    function onEnter() {
      const r = el!.getBoundingClientRect();
      box = { cx: r.left + r.width / 2 - pos.x, cy: r.top + r.height / 2 - pos.y, hw: r.width / 2, hh: r.height / 2 };
    }

    // Al moverse: la distancia del cursor al centro, dividida entre la mitad del tamaño, da un valor de -1 a 1
    // (clamp lo limita). Multiplicado por strength da el desplazamiento final.
    function onMove(e: PointerEvent) {
      const x = clamp((e.clientX - box.cx) / box.hw) * strength;
      const y = clamp((e.clientY - box.cy) / box.hh) * strength;
      // Transición corta mientras el cursor se mueve: sigue al cursor sin retraso visible.
      el!.style.transition = 'transform var(--dur-micro) var(--ease-out-soft)';
      place(x, y);
    }

    // Al salir: regresa al centro con una transición un poco más larga.
    function onLeave() {
      el!.style.transition = 'transform var(--dur-m) var(--ease-out)';
      // al final se borra el transform (ver el timeout de abajo)
      place(0, 0);
      clearTimeout(clearTimer);
      // 500 ms: espera a que termine la transición de regreso antes de quitar el transform.
      // Solo lo quita si el cursor no volvió a entrar (pos sigue en 0, 0).
      clearTimer = setTimeout(() => {
        if (pos.x === 0 && pos.y === 0) el!.style.transform = '';
      }, 500);
    }

    // Pone o quita los escuchadores según la condición actual de "puntero fino" y "reducir movimiento".
    // attached evita añadir dos veces el mismo escuchador.
    function sync() {
      const on = fine.matches && !reduce.matches;
      if (on && !attached) {
        el!.addEventListener('pointerenter', onEnter);
        el!.addEventListener('pointermove', onMove);
        el!.addEventListener('pointerleave', onLeave);
        attached = true;
      } else if (!on && attached) {
        el!.removeEventListener('pointerenter', onEnter);
        el!.removeEventListener('pointermove', onMove);
        el!.removeEventListener('pointerleave', onLeave);
        attached = false;
        // Al desactivarse se limpia cualquier desplazamiento que haya quedado.
        el!.style.transition = '';
        el!.style.transform = '';
        pos = { x: 0, y: 0 };
      }
    }

    // Primera revisión, y después cada vez que cambie la condición.
    sync();
    fine.addEventListener('change', sync);
    reduce.addEventListener('change', sync);
    // Limpieza: quita todos los escuchadores y deja el estilo sin tocar al desmontar.
    return () => {
      fine.removeEventListener('change', sync);
      reduce.removeEventListener('change', sync);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      clearTimeout(clearTimer);
      el.style.transition = '';
      el.style.transform = '';
    };
    // strength va en la lista de dependencias: si cambia, el efecto se vuelve a montar con el valor nuevo.
  }, [strength]);

  // display inline-flex: el envoltorio se comporta como el botón y no añade espacio extra.
  return (
    <span ref={ref} className={className} style={{ display: 'inline-flex' }}>
      {children}
    </span>
  );
}
