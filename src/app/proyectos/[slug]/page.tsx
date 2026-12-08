import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, projects } from '@/content/projects';
import { bodies } from '@/content/proyectos';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const title = `${p.name}: ${p.role}`;
  return {
    title,
    description: p.problem,
    openGraph: {
      type: 'article',
      locale: 'es_MX',
      title,
      description: p.problem,
      images: [p.cover.src],
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const load = bodies[slug];
  if (!load) notFound();
  const { default: Body } = await load();
  return <Body />;
}
