/**
 * Página de proyecto · ruta dinámica "/proyectos/[slug]/"
 *
 * Qué hace: muestra el caso de un proyecto (El Desván, Gymstars, Menú digital, KimmothyXIII).
 * Dónde se usa: las tarjetas de src/components/home/Projects.tsx y de Hero.tsx enlazan aquí.
 * El enlace "Todos los proyectos" de la barra del caso (CaseShell.tsx) vuelve a /#proyectos.
 * Cómo funciona:
 * - [slug] es el segmento de la URL: /proyectos/el-desvan/ da slug = "el-desvan".
 * - En el export estático, generateStaticParams crea una página por cada proyecto al construir.
 * - El cuerpo de cada caso vive en src/content/proyectos/ y se importa con import() al generar cada página.
 * - La metadata (título, descripción, imagen Open Graph) sale de src/content/projects.ts.
 * Ojo: solo se genera HTML para los slugs de generateStaticParams. Cualquier otro no existe en out/ y el servidor responde 404.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, projects } from '@/content/projects';
import { bodies } from '@/content/proyectos';

// Solo se generan las páginas listadas en generateStaticParams. Cualquier otro slug responde 404.
export const dynamicParams = false;

/**
 * Lista de slugs que Next construye como HTML estático, uno por proyecto.
 * @returns [{ slug }] para cada proyecto de src/content/projects.ts
 */
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/**
 * Título, descripción y imagen para buscadores y para compartir el enlace.
 * @param params promesa con el slug de la URL (en Next 15+ los params son asíncronos: hay que await)
 * @returns la metadata de la página; vacío si el slug no existe
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const title = `${p.name}: ${p.role}`;
  return {
    title,
    description: p.problem,
    // la imagen va sin asset(): metadataBase (layout.tsx) ya incluye el basePath
    openGraph: {
      type: 'article',
      locale: 'es_MX',
      title,
      description: p.problem,
      images: [p.cover.src],
    },
    // X (Twitter): misma imagen que Open Graph; si no, heredaría la del inicio desde layout.tsx
    twitter: { card: 'summary_large_image', title, description: p.problem, images: [p.cover.src] },
  };
}

/**
 * Pinta el caso del proyecto.
 * @param params promesa con el slug de la URL
 * @returns el componente del cuerpo del caso; llama notFound() si el slug no tiene contenido
 */
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // bodies: mapa slug → función que carga el módulo. Se ejecuta en el build, no en el navegador.
  const load = bodies[slug];
  // notFound() corta la función: lo que sigue no corre
  if (!load) notFound();
  const { default: Body } = await load();
  return <Body />;
}
