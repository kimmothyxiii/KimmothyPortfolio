'use client';

/**
 * HeroLogo · logo XIII de la portada, en plano y en 3D
 *
 * Qué hace: muestra el logo como imagen SVG. Cuando three.js está listo, lo cambia por una escena 3D
 * (canvas). Mientras tanto y si no hay WebGL, se queda el SVG plano en el mismo lugar, sin salto de diseño.
 * Dónde se usa: Hero.tsx, a la derecha de la portada (en celular, abajo).
 * Cómo funciona:
 *   - 'use client' (arriba del todo) indica a Next.js que este componente corre en el navegador, porque usa
 *     hooks y eventos. Hero.tsx sigue siendo de servidor.
 *   - three.js (unos 140 KB comprimidos (gzip)) se carga con import() dinámico: el navegador lo pide solo cuando se necesita.
 *   - Se carga cuando el logo está cerca de verse Y la persona ya interactuó (mover el puntero, tocar,
 *     desplazar o teclear), o pasan 7 s. Se pide en requestIdleCallback, cuando el navegador está libre.
 *     Así no compite con el texto de la portada, sobre todo en celular.
 *   - Con "ahorro de datos" activado (navigator.connection.saveData) nunca se carga.
 *   - El halo de detrás se mueve siguiendo el puntero, con suavizado en JS (ver abajo).
 * Ojo: el useEffect devuelve una función de limpieza. React la ejecuta al desmontar el componente: quita
 * listeners, cancela timers y llama a destroy() de la escena, para no dejar GPU ocupada.
 */

import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';
import { asset } from '@/lib/asset';

/** Logo de la portada. No recibe props. Pinta un SVG plano y, si puede, una escena 3D encima. */
export function HeroLogo() {
  // refs: apuntan a elementos reales del DOM (el contenedor y el canvas). Cambiarlas no vuelve a renderizar.
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // estado: cuando cambia, React vuelve a pintar. Aquí controla el atributo data-ready (ver CSS).
  const [ready, setReady] = useState(false);

  // useEffect corre después de pintar, solo en el navegador. El [] final: se ejecuta una vez al montar.
  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    if (!el || !box) return;
    // prefers-reduced-motion: el usuario pidió menos movimiento en su sistema operativo
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // destroy libera la escena 3D; se asigna cuando el módulo de three.js termina de cargar
    let destroy: (() => void) | undefined;
    // cancelled evita crear la escena si el componente ya se desmontó mientras cargaba
    let cancelled = false;

    const load = () => {
      // import('./xiii-scene') es la carga dinámica: el archivo y three.js se descargan aquí, no antes.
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
    // saveData: la API del navegador que indica que la persona pidió ahorrar datos.
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // requestIdleCallback: el navegador ejecuta la función cuando termina de atender lo urgente. Algunos navegadores no la tienen.
    const hasIdle = 'requestIdleCallback' in window;
    let idle = 0;
    let isNear = false; // el logo está cerca de la pantalla
    let engaged = false; // hubo interacción (o pasaron 7 s)
    let started = false; // ya se pidió three.js; evita pedirlo dos veces
    const start = () => {
      if (started || !isNear || !engaged || saveData) return;
      started = true;
      near.disconnect(); // ya no hace falta vigilar el logo
      // timeout 1200 ms: si el navegador nunca queda libre, se ejecuta igual al cumplirse ese tiempo
      // 200 ms: respaldo para navegadores sin requestIdleCallback
      idle = hasIdle ? window.requestIdleCallback(load, { timeout: 1200 }) : window.setTimeout(load, 200);
    };
    // IntersectionObserver avisa cuando un elemento entra o sale de la pantalla.
    // rootMargin 200px: avisa 200 px antes de que el logo sea visible.
    const near = new IntersectionObserver(([entry]) => {
      isNear = entry.isIntersecting;
      start();
    }, { rootMargin: '200px' });
    near.observe(box);
    const INTENT = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'] as const;
    // once: true en cada listener: la primera interacción basta, después se quitan.
    const engage = () => {
      engaged = true;
      INTENT.forEach((t) => window.removeEventListener(t, engage));
      start();
    };
    INTENT.forEach((t) => window.addEventListener(t, engage, { passive: true, once: true }));
    // passive: true le dice al navegador que el listener no cancela el desplazamiento (scroll más fluido)
    // 7 s: si la persona no interactúa, igual se carga (engage) para que la escena no tarde para siempre
    const fallback = window.setTimeout(engage, 7000);

    // (hover: hover) and (pointer: fine): casi siempre significa mouse o trackpad. En celular no hay halo que seguir.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // el halo de detrás se mueve hasta 18 px en x y 12 px en y, en sentido contrario al puntero: da profundidad (parallax)
    // seguimiento suavizado en JS (no transición CSS): igual de suave con "reducir movimiento"
    // goal: a dónde quiere llegar el halo. glow: dónde está ahora. Cada cuadro, glow se acerca a goal.
    const goal = { x: 0, y: 0 }, glow = { x: 0, y: 0 };
    let glowRaf = 0; // id del requestAnimationFrame pendiente; 0 = no hay animación corriendo
    const stepGlow = () => {
      // lerp (interpolación lineal): avanza 12 % de la distancia restante en cada cuadro.
      // Se aplica por cuadro, así que la velocidad depende de los cuadros por segundo.
      glow.x += (goal.x - glow.x) * 0.12;
      glow.y += (goal.y - glow.y) * 0.12;
      // toFixed(1): redondea a un decimal para no escribir valores absurdos en el estilo
      box.style.setProperty('--gx', `${glow.x.toFixed(1)}px`);
      box.style.setProperty('--gy', `${glow.y.toFixed(1)}px`);
      // sigue pidiendo cuadros mientras la distancia sea mayor a 0.1 px; al llegar, se detiene
      glowRaf = Math.abs(goal.x - glow.x) + Math.abs(goal.y - glow.y) > 0.1 ? requestAnimationFrame(stepGlow) : 0;
    };
    const onMove = (e: PointerEvent) => {
      // clientX / innerWidth va de 0 a 1; * 2 - 1 lo lleva a -1..1 (centro = 0). El signo menos invierte la dirección.
      goal.x = -((e.clientX / window.innerWidth) * 2 - 1) * 18;
      goal.y = -((e.clientY / window.innerHeight) * 2 - 1) * 12;
      // si no hay animación corriendo, la arranca; si ya corre, solo cambia la meta
      if (!glowRaf) glowRaf = requestAnimationFrame(stepGlow);
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });

    // Limpieza: React la ejecuta al salir de la página. Deshace todo lo que se creó arriba.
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

  // data-ready solo existe cuando la escena está lista; el CSS usa ese atributo para cambiar de plano a 3D.
  // aria-hidden="true": el logo es decorativo; el lector de pantalla no lo anuncia.
  // alt="" en la imagen: mismo motivo. fetchPriority="high": la imagen es visible desde el inicio, se descarga antes.
  return (
    <div ref={wrap} className={styles.visual} data-ready={ready ? '' : undefined} aria-hidden="true">
      <div className={styles.glow} />
      <img className={styles.flat} src={asset('/img/xiii-claro.svg')} alt="" width={650} height={480} fetchPriority="high" />
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
