'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const SELECTOR = '[data-reveal]:not([data-revealed])';

/**
 * Revela los elementos [data-reveal] al entrar en pantalla (data-revealed="").
 * Una sola instancia para toda la página. Renderiza null.
 */
export function RevealRoot() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // el script de <head> quita html.js si esto no llega a correr (JS bloqueado o roto): nada queda oculto
    (window as Window & { __reveal?: boolean }).__reveal = true;
    let frame = 0;

    const reveal = (el: Element) => el.setAttribute('data-revealed', '');

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // un elemento más alto que la pantalla nunca llega al 15 %: basta con que cubra el 15 % de la vista
          const vh = entry.rootBounds?.height ?? window.innerHeight;
          const enough = entry.intersectionRect.height >= Math.min(entry.boundingClientRect.height, vh) * 0.15;
          if (!enough) continue;
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      { threshold: [0, 0.05, 0.15], rootMargin: '0px 0px -10% 0px' },
    );

    const watch = (el: Element) => {
      if (reduce) reveal(el);
      else io.observe(el);
    };

    const scanNode = (node: Element) => {
      if (node.matches(SELECTOR)) watch(node);
      node.querySelectorAll(SELECTOR).forEach(watch);
    };

    // Los que ya están en pantalla al cargar se revelan en el siguiente frame.
    const revealVisible = () => {
      frame = 0;
      const vh = window.innerHeight * 0.9;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (visible > 0 && visible >= Math.min(r.height, vh) * 0.15) {
          reveal(el);
          io.unobserve(el);
        }
      });
    };

    scanNode(document.body);
    frame = requestAnimationFrame(revealVisible);

    // Nodos que aparecen después (filtros, contenido montado tarde).
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof Element) scanNode(node);
        });
      }
    });
    mo.observe(document.getElementById('contenido') ?? document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
