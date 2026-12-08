'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';
import { asset } from '@/lib/asset';

/*
 * Logo XIII en 3D. Mientras three.js carga (o si no hay WebGL) se ve el logo plano en el mismo sitio,
 * así no hay salto de diseño. three.js se pide después de pintar el texto: no compite con el título.
 */
export function HeroLogo() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    if (!el || !box) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let destroy: (() => void) | undefined;
    let cancelled = false;

    const load = () => {
      import('./xiii-scene')
        .then(({ createXiiiScene }) => {
          if (cancelled) return;
          try {
            destroy = createXiiiScene(el, { reducedMotion: reduced, onReady: () => setReady(true), onLost: () => setReady(false) }).destroy;
          } catch {
            // sin WebGL: se queda el logo plano
          }
        })
        .catch(() => {});
    };
    // three.js (~140 KB) se pide cuando el logo está cerca de verse Y la persona ya interactuó
    // (mover el puntero, tocar, desplazar o teclear) o pasaron 7 s. Así no compite con la carga
    // inicial, sobre todo en celular. Nunca con "ahorro de datos".
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const hasIdle = 'requestIdleCallback' in window;
    let idle = 0;
    let isNear = false;
    let engaged = false;
    let started = false;
    const start = () => {
      if (started || !isNear || !engaged || saveData) return;
      started = true;
      near.disconnect();
      idle = hasIdle ? window.requestIdleCallback(load, { timeout: 1200 }) : window.setTimeout(load, 200);
    };
    const near = new IntersectionObserver(([entry]) => {
      isNear = entry.isIntersecting;
      start();
    }, { rootMargin: '200px' });
    near.observe(box);
    const INTENT = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'] as const;
    const engage = () => {
      engaged = true;
      INTENT.forEach((t) => window.removeEventListener(t, engage));
      start();
    };
    INTENT.forEach((t) => window.addEventListener(t, engage, { passive: true, once: true }));
    const fallback = window.setTimeout(engage, 7000);

    // el halo de detrás se mueve al 40 % y en sentido contrario: da profundidad (parallax)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // seguimiento suavizado en JS (no transición CSS): igual de suave con "reducir movimiento"
    const goal = { x: 0, y: 0 }, glow = { x: 0, y: 0 };
    let glowRaf = 0;
    const stepGlow = () => {
      glow.x += (goal.x - glow.x) * 0.12;
      glow.y += (goal.y - glow.y) * 0.12;
      box.style.setProperty('--gx', `${glow.x.toFixed(1)}px`);
      box.style.setProperty('--gy', `${glow.y.toFixed(1)}px`);
      glowRaf = Math.abs(goal.x - glow.x) + Math.abs(goal.y - glow.y) > 0.1 ? requestAnimationFrame(stepGlow) : 0;
    };
    const onMove = (e: PointerEvent) => {
      goal.x = -((e.clientX / window.innerWidth) * 2 - 1) * 18;
      goal.y = -((e.clientY / window.innerHeight) * 2 - 1) * 12;
      if (!glowRaf) glowRaf = requestAnimationFrame(stepGlow);
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelled = true;
      near.disconnect();
      window.clearTimeout(fallback);
      INTENT.forEach((t) => window.removeEventListener(t, engage));
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(glowRaf);
      destroy?.();
    };
  }, []);

  return (
    <div ref={wrap} className={styles.visual} data-ready={ready ? '' : undefined} aria-hidden="true">
      <div className={styles.glow} />
      <img className={styles.flat} src={asset('/img/xiii-claro.svg')} alt="" width={650} height={480} fetchPriority="high" />
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
