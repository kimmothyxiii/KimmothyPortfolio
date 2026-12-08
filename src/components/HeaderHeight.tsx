'use client';

/**
 * HeaderHeight · copia la altura real del header a la variable CSS --header-h.
 *
 * Qué hace: escribe en <html> la propiedad --header-h con la altura del header, en px.
 * Dónde se usa: Header.tsx lo pinta como primer hijo del <header>.
 * Cómo funciona:
 * - El elemento <span hidden> no se ve. Sirve de punto de partida para encontrar el <header> con closest().
 * - ResizeObserver avisa cada vez que cambia el tamaño del header (por ejemplo, al pasar a celular
 *   y el menú baja a otra línea). Así --header-h siempre tiene el valor correcto.
 * - Otros estilos usan var(--header-h) para ponerse debajo del header (sticky en CaseShell.module.css).
 *
 * Ojo: si el header no existe o JS no corre, la variable no se escribe y CSS usa su valor de respaldo
 * (69 px, el valor que globals.css declara en :root).
 */

import { useEffect, useRef } from 'react';

/**
 * Escribe la altura real del header en --header-h (fallback de 69px en globals.css).
 * No recibe props. Renderiza un span oculto.
 */
export function HeaderHeight() {
  // ref da acceso al span real del DOM, para llegar desde él al header.
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // closest('header') sube por el árbol del DOM hasta el <header> que contiene este span.
    const header = marker.current?.closest('header');
    if (!header) return;
    const root = document.documentElement;
    // write mide la altura y la guarda en la variable de <html>. getBoundingClientRect incluye el borde.
    const write = () => root.style.setProperty('--header-h', `${header.getBoundingClientRect().height}px`);
    write();
    // ResizeObserver llama a write cada vez que cambia el tamaño del header.
    const ro = new ResizeObserver(write);
    ro.observe(header);
    // Limpieza: deja de observar y quita la variable si el componente se desmonta.
    return () => {
      ro.disconnect();
      root.style.removeProperty('--header-h');
    };
  }, []);

  // hidden: el span no se muestra ni ocupa espacio.
  return <span ref={marker} hidden />;
}
