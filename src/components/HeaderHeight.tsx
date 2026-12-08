'use client';

import { useEffect, useRef } from 'react';

/** Escribe la altura real del header en --header-h (fallback de 69px en globals.css). */
export function HeaderHeight() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = marker.current?.closest('header');
    if (!header) return;
    const root = document.documentElement;
    const write = () => root.style.setProperty('--header-h', `${header.getBoundingClientRect().height}px`);
    write();
    const ro = new ResizeObserver(write);
    ro.observe(header);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--header-h');
    };
  }, []);

  return <span ref={marker} hidden />;
}
