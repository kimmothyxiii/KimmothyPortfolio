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
