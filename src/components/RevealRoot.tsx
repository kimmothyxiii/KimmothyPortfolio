'use client';

/**
 * RevealRoot · revela con una animación los elementos [data-reveal] al entrar en pantalla.
 *
 * Qué hace: cada elemento con el atributo data-reveal empieza oculto (lo controla CSS).
 * Cuando una parte suficiente de él entra en la pantalla, se marca con data-revealed=""
 * y CSS lo muestra con una transición.
 * Dónde se usa: src/app/layout.tsx, una sola vez para toda la página. Renderiza null: no pinta nada.
 * Cómo funciona:
 * - Un solo IntersectionObserver vigila todos los [data-reveal]. Es más ligero que uno por elemento.
 *   IntersectionObserver avisa cuando un elemento cruza el área visible de la ventana.
 * - Revela cuando la parte visible llega al 15 % de min(alto del elemento, alto de la ventana).
 *   Así un elemento más alto que la pantalla también aparece, porque nunca llegaría al 15 % de su alto completo.
 * - Al revelarse, el elemento se deja de observar (unobserve) para no gastar trabajo.
 * - Un MutationObserver vigila #contenido. Si aparece contenido nuevo después (filtros, contenido que llega tarde),
 *   también se observa.
 * - Con "reducir movimiento" revela todo de inmediato, sin observar.
 * - Al cambiar de página (pathname) el efecto se vuelve a correr para los elementos nuevos.
 *
 * Ojo: el script de <head> quita la clase html.js si este componente no llega a correr. Así nada queda oculto
 * cuando JS está bloqueado. Por eso window.__reveal se marca aquí.
 */

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Selector que busca elementos marcados con data-reveal y que todavía no se han revelado.
// :not([data-revealed]) excluye los que ya se mostraron.
const SELECTOR = '[data-reveal]:not([data-revealed])';

/**
 * Revela los elementos [data-reveal] al entrar en pantalla (data-revealed="").
 * Una sola instancia para toda la página. Renderiza null.
 */
export function RevealRoot() {
  // usePathname devuelve la ruta actual (por ejemplo "/proyectos/x/"). Cambia al navegar entre páginas.
  const pathname = usePathname();

  useEffect(() => {
    // Si el sistema pide menos movimiento, no hay que observar nada: se revela todo ya.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // el script de <head> quita html.js si esto no llega a correr (JS bloqueado o roto): nada queda oculto
    (window as Window & { __reveal?: boolean }).__reveal = true;
    // Id del requestAnimationFrame pendiente, para poder cancelarlo al limpiar.
    let frame = 0;

    // Marca el elemento como revelado. CSS usa el selector [data-revealed] para mostrarlo.
    const reveal = (el: Element) => el.setAttribute('data-revealed', '');

    // --- Observador de intersección ---
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // un elemento más alto que la pantalla nunca llega al 15 %: basta con que cubra el 15 % de la vista
          // rootBounds es el área visible (la ventana). Si no está disponible, se usa innerHeight.
          const vh = entry.rootBounds?.height ?? window.innerHeight;
          // intersectionRect.height es cuánto del elemento está dentro de la pantalla, en px.
          const enough = entry.intersectionRect.height >= Math.min(entry.boundingClientRect.height, vh) * 0.15;
          if (!enough) continue;
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      // threshold: avisa en 0, 5 % y 15 % de visibilidad. rootMargin recorta 10 % abajo: se revela un poco antes de que
      // el elemento llegue al borde inferior, no justo en él.
      { threshold: [0, 0.05, 0.15], rootMargin: '0px 0px -10% 0px' },
    );

    // Decide si un elemento se revela ya (con movimiento reducido) o se empieza a observar.
    const watch = (el: Element) => {
      if (reduce) reveal(el);
      else io.observe(el);
    };

    // Busca en un nodo nuevo el propio elemento y todos sus descendientes que cumplan el selector.
    const scanNode = (node: Element) => {
      if (node.matches(SELECTOR)) watch(node);
      node.querySelectorAll(SELECTOR).forEach(watch);
    };

    // Los que ya están en pantalla al cargar se revelan en el siguiente frame.
    // IntersectionObserver avisa en un momento posterior; esto evita que el contenido visible al cargar
    // se quede esperando a que se mueva el scroll. Se usa 90 % de la altura para no revelar lo que apenas asoma abajo.
    const revealVisible = () => {
      frame = 0;
      const vh = window.innerHeight * 0.9;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        // visible: cuántos px del elemento caen dentro de la zona visible (entre el borde superior y vh).
        const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (visible > 0 && visible >= Math.min(r.height, vh) * 0.15) {
          reveal(el);
          io.unobserve(el);
        }
      });
    };

    // Primera pasada sobre todo el cuerpo de la página.
    scanNode(document.body);
    frame = requestAnimationFrame(revealVisible);

    // Nodos que aparecen después (filtros, contenido montado tarde).
    // Se observa #contenido si existe; si no, todo el body. subtree: true incluye los descendientes.
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          // addedNodes puede traer texto u otros nodos que no son Element. Solo los Element tienen matches().
          if (node instanceof Element) scanNode(node);
        });
      }
    });
    mo.observe(document.getElementById('contenido') ?? document.body, { childList: true, subtree: true });

    // Limpieza: al cambiar de página o desmontar, se desconectan los observadores y se cancela el frame pendiente.
    return () => {
      io.disconnect();
      mo.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
    // pathname en la lista de dependencias: al cambiar de página el efecto corre de nuevo para el contenido nuevo.
  }, [pathname]);

  // Este componente no pinta nada; solo maneja el comportamiento.
  return null;
}
