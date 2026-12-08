'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type Props = { children: ReactNode; strength?: number; className?: string };

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/**
 * Envuelve un botón y lo atrae un poco hacia el cursor (máximo `strength` px).
 * Solo con puntero fino y sin "reducir movimiento"; si no, no hace nada.
 * No usa dependencias: mueve el envoltorio directo en el DOM, sin re-render por cada movimiento.
 */
export function Magnetic({ children, strength = 6, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pos = { x: 0, y: 0 };
    let attached = false;
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    function place(x: number, y: number) {
      pos = { x, y };
      el!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    // el centro se mide una vez al entrar: medirlo a media transición hace vibrar el botón
    let box = { cx: 0, cy: 0, hw: 1, hh: 1 };
    function onEnter() {
      const r = el!.getBoundingClientRect();
      box = { cx: r.left + r.width / 2 - pos.x, cy: r.top + r.height / 2 - pos.y, hw: r.width / 2, hh: r.height / 2 };
    }

    function onMove(e: PointerEvent) {
      const x = clamp((e.clientX - box.cx) / box.hw) * strength;
      const y = clamp((e.clientY - box.cy) / box.hh) * strength;
      el!.style.transition = 'transform var(--dur-micro) var(--ease-out-soft)';
      place(x, y);
    }

    function onLeave() {
      el!.style.transition = 'transform var(--dur-m) var(--ease-out)';
      // 'none' al final: un transform (aunque sea 0) convierte al envoltorio en bloque de referencia
      // para elementos fixed, y rompería el aviso de copiado
      place(0, 0);
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        if (pos.x === 0 && pos.y === 0) el!.style.transform = '';
      }, 500);
    }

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
        el!.style.transition = '';
        el!.style.transform = '';
        pos = { x: 0, y: 0 };
      }
    }

    sync();
    fine.addEventListener('change', sync);
    reduce.addEventListener('change', sync);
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
  }, [strength]);

  return (
    <span ref={ref} className={className} style={{ display: 'inline-flex' }}>
      {children}
    </span>
  );
}
