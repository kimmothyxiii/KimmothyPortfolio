/**
 * Inicio · ruta "/"
 *
 * Qué hace: arma la página de inicio con sus cinco secciones, en orden.
 * Dónde se usa: es la página que Next genera en out/index.html.
 * Cómo funciona:
 * - Cada sección es un componente de src/components/home/; esta página solo los pone en orden.
 * - Las secciones se revelan al hacer scroll (data-reveal, ver motion.css).
 * Ojo: el orden de las secciones es una decisión de contenido. "En curso" va al final.
 */
import { Hero } from '@/components/home/Hero';
import { Projects } from '@/components/home/Projects';
import { InProgress } from '@/components/home/InProgress';
import { Skills } from '@/components/home/Skills';
import { HowIWork } from '@/components/home/HowIWork';

/** Inicio. Contenido del canvas docs/canvas/Main.dc.html; En curso va al final (auditoría 2026-12-07): primero lo terminado. */
export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Skills />
      <HowIWork />
      <InProgress />
    </>
  );
}
