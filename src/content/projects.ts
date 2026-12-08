import type { Project, Skill } from './types';
import { asset } from '@/lib/asset';

export const SKILL_LABELS: Record<Skill, string> = {
  ux: 'Investigación UX',
  ui: 'Interfaces',
  marca: 'Marca',
  front: 'Front-end',
};

export const projects: Project[] = [
  {
    slug: 'el-desvan',
    n: '01',
    name: 'El Desván',
    kind: 'Cliente real',
    date: 'Oct.–nov. 2026',
    status: 'entregado',
    statusLabel: 'Entregado',
    skills: ['ux', 'ui', 'marca'],
    tint: 'var(--p-desvan)',
    readingTime: '6 min',
    problem: 'Una cafetería con librería sin identidad: cada pieza parecía de un lugar distinto.',
    role: 'Investigación, marca, sistema de diseño, impresos y web',
    result: 'Entrega aprobada. El color principal medía 2.41:1; lo cambié por uno de 6.92:1.',
    cover: { src: '/img/desvan-mock-menu.webp', alt: 'Carta A5 de El Desván con una ficha de temporada colgada de una argolla de latón', width: 1280, height: 828 },
    featured: true,
    teaser: 'Marca, carta, empaque y web para una cafetería con librería.',
  },
  {
    slug: 'gymstars',
    n: '02',
    name: 'Gymstars',
    kind: 'Producto propio',
    date: '2026',
    status: 'desarrollo',
    statusLabel: 'En desarrollo',
    skills: ['ux', 'ui', 'front'],
    tint: 'var(--p-gymstars)',
    readingTime: '3 min',
    problem: 'Las apps de gym registran series, pero no ayudan a volver la semana siguiente.',
    role: 'Producto, UX y desarrollo',
    result: 'Un ranking entre amigos que premia la constancia, no el peso.',
    cover: { src: '/img/gym-inicio.webp', alt: 'Inicio de Gymstars con la semana y el plan', width: 488, height: 1055, phone: true },
    teaser: 'Un ranking que premia volver, no levantar más.',
  },
  {
    slug: 'menu-digital',
    n: '03',
    name: 'Menú digital',
    kind: 'Micro app',
    date: '2026',
    status: 'prototipo',
    statusLabel: 'Prototipo',
    skills: ['ui', 'front'],
    tint: 'var(--p-menu)',
    readingTime: '3 min',
    problem: 'Negocios pequeños que quieren carta y pedidos por WhatsApp sin pagar una app.',
    role: 'Diseño y desarrollo',
    result: 'Una base que sirve a varios negocios. El Desván es el primero.',
    cover: { src: '/img/menu-carta.webp', alt: 'Carta de El Desván en el celular', width: 488, height: 1055, phone: true },
    teaser: 'Una sola base de código para la carta de varios negocios.',
  },
  {
    slug: 'kimmothyxiii',
    n: '04',
    name: 'KimmothyXIII',
    kind: 'Marca personal',
    date: '2026',
    status: 'en-uso',
    statusLabel: 'En uso',
    skills: ['marca'],
    tint: 'var(--p-xiii)',
    readingTime: '2 min',
    problem: 'Un canal de YouTube que no se veía igual en miniaturas, banner y carruseles.',
    role: 'Identidad y diseño para contenido',
    result: 'Un morado, un ángulo de 13° y dos modos, aplicados a 4 miniaturas.',
    cover: { src: '/img/yt-gu02.webp', alt: 'Miniatura de la guía GU02 del canal KimmothyXIII', width: 1280, height: 720 },
    teaser: 'Un sistema de marca para un canal de YouTube.',
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function nextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

export const CONTACT_EMAIL = 'kimmothyxiii@gmail.com';
export const CV = { es: asset('/cv/CV_Alejandro_Rincon_ES.pdf'), en: asset('/cv/Resume_Alejandro_Rincon_EN.pdf') };
