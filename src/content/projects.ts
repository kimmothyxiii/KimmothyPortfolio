/**
 * projects.ts · la lista de proyectos y los datos compartidos del sitio
 *
 * Qué hace: guarda los cuatro proyectos (El Desván, Gymstars, Menú digital y KimmothyXIII), las etiquetas de
 * las habilidades, y dos funciones para buscar proyectos. También guarda el correo de contacto y las rutas del CV.
 * Dónde se usa: Projects.tsx y Hero.tsx (sección y botón de portada), CaseShell.tsx (siguiente proyecto),
 * app/proyectos/[slug]/page.tsx (rutas y metadatos), Header.tsx y Footer.tsx (CV), CopyEmail.tsx (correo).
 * Cómo funciona:
 *   - Cada proyecto es un objeto Project (ver types.ts para el significado de cada campo).
 *   - El orden del array es el orden de la sección Proyectos y el de "siguiente proyecto".
 *   - Los textos de problem, role y result se ven en la tarjeta. Cambiarlos cambia lo que ve la persona.
 *   - Para añadir un proyecto, sigue los pasos en la cabecera de types.ts.
 * Ojo: result se muestra como "Resultado" o "Objetivo" según el status. Un proyecto en desarrollo no debe
 * tener un resultado medido.
 */

import type { Project, Skill } from './types';
import { asset } from '@/lib/asset';

// Etiquetas visibles de cada habilidad. Las claves (ux, ui, marca, front) son los valores de Project.skills.
export const SKILL_LABELS: Record<Skill, string> = {
  ux: 'Investigación UX',
  ui: 'Interfaces',
  marca: 'Marca',
  front: 'Front-end',
};

// Los cuatro proyectos, en el orden en que aparecen en el sitio.
export const projects: Project[] = [
  {
    // primer proyecto: cliente real. featured hace que ocupe el ancho completo en la sección.
    slug: 'el-desvan',
    n: '01', // número del proyecto, para mostrar "Proyecto 01"
    name: 'El Desván',
    kind: 'Cliente real',
    date: 'Oct.–nov. 2026',
    status: 'entregado', // entregado: la etiqueta de la tarjeta es "Resultado"
    statusLabel: 'Entregado',
    skills: ['ux', 'ui', 'marca'],
    tint: 'var(--p-desvan)', // color de fondo del proyecto, definido en globals.css
    readingTime: '6 min',
    problem: 'Una cafetería con librería sin identidad: cada pieza parecía de un lugar distinto.',
    role: 'Investigación, marca, sistema de diseño, impresos y web',
    result: 'Entrega aprobada. El color principal medía 2.41:1; lo cambié por uno de 6.92:1.',
    cover: { src: '/img/desvan-mock-menu.webp', alt: 'Carta A5 de El Desván con una ficha de temporada colgada de una argolla de latón', width: 1280, height: 828 },
    featured: true,
    teaser: 'Marca, carta, empaque y web para una cafetería con librería.',
  },
  {
    // producto propio en desarrollo: la etiqueta de la tarjeta es "Objetivo" (aún no hay resultado)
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
    // phone: true. La portada es una captura de celular y se muestra entera (ver Projects.module.css, .phoneImg).
    cover: { src: '/img/gym-inicio.webp', alt: 'Inicio de Gymstars con la semana y el plan', width: 488, height: 1055, phone: true },
    teaser: 'Un ranking que premia volver, no levantar más.',
  },
  {
    // prototipo: funciona con un negocio, no está en uso todavía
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
    // en uso: ya la usa el canal, así que la etiqueta es "Resultado"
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

/**
 * Busca un proyecto por su slug.
 * @returns el proyecto, o undefined si no existe ese slug.
 */
export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/**
 * Devuelve el proyecto que sigue en el orden de la lista. Después del último, vuelve al primero (%).
 * Lo usa CaseShell para la tarjeta "Siguiente proyecto".
 */
export function nextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  // % projects.length: el módulo hace que el índice vuelva a 0 después del último
  return projects[(i + 1) % projects.length];
}

// Correo de contacto. Lo usa CopyEmail para copiarlo.
export const CONTACT_EMAIL = 'kimmothyxiii@gmail.com';
// Rutas del CV en español e inglés (los PDF están en public/cv/). asset() añade el prefijo de GitHub Pages si hace falta.
export const CV = { es: asset('/cv/CV_Alejandro_Rincon_ES.pdf'), en: asset('/cv/Resume_Alejandro_Rincon_EN.pdf') };
