# Arquitectura del portafolio

Guía para entender cómo está armado el sitio y por dónde empezar a leer. Cada archivo de código tiene además una cabecera que explica qué hace y dónde se usa.

## 1. La idea general

El sitio se **genera una vez** (`npm run build`) y queda como archivos estáticos en `out/`. No hay servidor que responda en tiempo real: cada página ya está escrita en HTML cuando alguien la abre. React se "hidrata" en el navegador para lo interactivo (filtros, copiar correo, logo 3D, animaciones).

```
src/content/  (datos y textos)
      │
      ▼
src/app/      (rutas: qué página existe y qué componentes usa)
      │
      ▼
src/components/  (cómo se ve y cómo se comporta)
      │
      ▼
src/app/globals.css + motion.css  (tokens: color, tipo, espacio, tiempo)
```

Regla práctica: **el contenido vive en `content/`, la forma en `components/`**. Para cambiar un texto casi nunca hace falta tocar un componente.

## 2. Rutas

En el App Router de Next.js cada carpeta dentro de `src/app/` es una ruta y su `page.tsx` es la página.

| URL | Archivo | Qué pinta |
|---|---|---|
| `/` | `src/app/page.tsx` | Inicio: Hero, Proyectos, Habilidades, Cómo trabajo, En curso. |
| `/proyectos/<slug>/` | `src/app/proyectos/[slug]/page.tsx` | La página de un proyecto. `[slug]` es una ruta dinámica. |
| cualquier otra | `src/app/not-found.tsx` | Página 404. |

`src/app/layout.tsx` envuelve **todas** las páginas: carga las fuentes, define el título y la descripción para buscadores, y pone el Header, el `<main>` y el Footer.

### Cómo se generan las páginas de proyecto

Como el sitio es estático, Next necesita saber de antemano qué slugs existen:

1. `generateStaticParams()` recorre `projects` (en `src/content/projects.ts`) y devuelve un slug por proyecto. Next genera una carpeta HTML por cada uno.
2. `dynamicParams = false` hace que cualquier otro slug dé 404.
3. `generateMetadata()` arma el título y la descripción de cada proyecto a partir de sus datos.
4. La página busca el contenido en `bodies` (`src/content/proyectos/index.ts`) y lo importa con `import()`. Como la página es de servidor, esto pasa durante el build: cada proyecto se convierte en su propio HTML y el navegador nunca descarga el texto del caso como JavaScript.

## 3. Servidor o cliente

Por defecto, en el App Router los componentes son **de servidor**: se ejecutan durante el build y llegan al navegador como HTML, sin JavaScript. Un archivo que empieza con `'use client'` es **de cliente**: además del HTML, su código se envía al navegador para que pueda tener estado (`useState`), efectos (`useEffect`) o escuchar eventos.

En este sitio son de cliente solo los que lo necesitan:

| Componente | Por qué es de cliente |
|---|---|
| `Projects` | Filtro por habilidad y cambio de vista (estado). |
| `CaseShell` | Índice activo, barra de progreso y la "lente" de evidencia. |
| `HeroLogo` | Carga three.js y sigue el puntero. |
| `CopyEmail` | Portapapeles y aviso flotante. |
| `RevealRoot`, `Magnetic`, `HeaderHeight` | Observan el DOM o el puntero. |

Todo lo demás (textos, secciones, piezas de caso) es de servidor y no añade JavaScript. Excepción: `InProgress` y `Skills` llevan `'use client'` sin necesitarlo (no usan estado ni eventos), así que hoy envían algo de JavaScript de más; se puede quitar la directiva.

## 4. Datos de los proyectos

Dos niveles:

- **Ficha** (`src/content/projects.ts`): un objeto `Project` por proyecto con nombre, estado, habilidades, portada, problema, rol, resultado y color. La usan la tarjeta del inicio, la portada del caso y la tarjeta "siguiente proyecto". Su forma está en `src/content/types.ts`.
- **Cuerpo** (`src/content/proyectos/<slug>.tsx`): el texto completo del caso, escrito con las piezas de `src/components/case/`.

Piezas del caso (todas se importan desde `@/components/case`):

| Pieza | Uso |
|---|---|
| `CaseShell` | Marco de la página: portada, resumen, índice lateral, progreso, lente y tarjetas finales. |
| `Step` | Una sección del caso (Problema, Qué investigué…). Su `id` debe coincidir con uno de `steps`. |
| `Claim` | Una afirmación con su etiqueta: `dato`, `idea` o `curso`. La lente filtra por esto. |
| `Gap` | Lo que falta probar. |
| `Figure`, `FigureRow` | Imágenes con pie, sueltas o en fila. |
| `Facts`, `Numbers`, `Note`, `Sub` | Ficha de datos, cifras, notas y subtítulos. |

### Añadir un proyecto

1. Guarda las imágenes en `public/img/` en WebP.
2. Añade un objeto a `projects` en `src/content/projects.ts` con un `slug` nuevo (será la URL). `cover.src` va con la ruta tal cual (`/img/x.webp`): `Projects.tsx` le aplica `asset()`. Lo mismo en `<Figure src=…>`.
3. Si usa un color nuevo, crea el token `--p-<nombre>` en `globals.css` y ponlo en `tint`.
4. Crea `src/content/proyectos/<slug>.tsx` copiando la estructura de uno existente (`menu-digital.tsx` es el más corto).
5. Regístralo en `bodies` de `src/content/proyectos/index.ts`.
6. Añade su ruta (`/proyectos/<slug>/`) a la lista `PROJECT_PATHS` de `tests/smoke.spec.ts` y `tests/overflow.spec.ts`. Las listas están escritas a mano, así que un proyecto nuevo no queda probado si no lo añades.
7. `npm run build && npm test`.

## 5. Estilos

- **Tokens** en `src/app/globals.css`: colores (`--ink`, `--text`, `--lila`, `--violet`…), tipografías (`--font-display`, `--font-serif`), medidas (`--wrap`, `--gutter`) y movimiento (`--ease-out`, `--dur-m`…). Un componente nunca escribe un color a mano: usa la variable.
- **CSS Modules**: `Hero.module.css` solo afecta a `Hero.tsx`. Next renombra las clases (`.title` pasa a algo como `Hero_title__x7a2`) para que no choquen entre componentes. Para apuntar a una clase global desde un módulo se usa `:global(...)`, por ejemplo `:global(html.js) .word`.
- **Móvil primero**: los estilos base son para pantallas chicas y los `@media (min-width: …)` añaden lo de escritorio.
- **Hover solo con ratón**: los `:hover` van dentro de `@media (hover: hover)`. En pantallas táctiles el hover se queda "pegado" tras tocar, y así se evita.

## 6. Movimiento

Tres capas, de más simple a más compleja:

1. **Entradas al hacer scroll** (`motion.css` + `RevealRoot.tsx`). Un elemento con `data-reveal` empieza invisible y aparece cuando entra en pantalla. Solo se ocultan si `<html>` tiene la clase `js`, que pone un script en `layout.tsx` antes de pintar. Si el JavaScript falla, a los 4 s se quita la clase y todo se ve.
2. **Microinteracciones** (`globals.css`, `Magnetic.tsx`, `spotlight.ts`): botones que suben 1 px y se encogen al presionar, un brillo que sigue al puntero en las tarjetas y un CTA que se acerca un poco al cursor.
3. **Logo 3D** (`HeroLogo.tsx` + `xiii-scene.ts`). `HeroLogo` muestra primero el SVG plano y carga three.js solo cuando el logo está cerca de verse y la persona ya interactuó (o pasan 7 s). Así no compite con la carga inicial en celular. Cuando la escena está lista, cambia del SVG al canvas con un fundido.

**Movimiento reducido.** Si el sistema operativo pide reducir el movimiento (`prefers-reduced-motion: reduce`), no hay entradas ni flotación: el contenido aparece directo. El logo y el halo siguen al puntero, porque solo se mueven cuando la persona mueve el ratón.

Curvas y duraciones: entradas con `--ease-out` (llega rápido y frena largo), salidas un ~30 % más cortas, escalonado de 45-60 ms entre elementos.

## 7. Rendimiento y accesibilidad

- Imágenes en WebP con `width` y `height` (reservan espacio y no hay saltos al cargar); las que están bajo el primer pantallazo usan `loading="lazy"`.
- Fuentes locales (`next/font/local`) con `display: swap`.
- three.js solo en el inicio, cargado tarde, y se pausa fuera de pantalla o con la pestaña oculta.
- Enlace "Ir al contenido", foco visible, áreas táctiles de 44 px, contraste revisado. Las pruebas pasan axe-core en cada página.
- Lighthouse (medido el 2026-12-07 sobre el build local): rendimiento 91 (inicio) y 93 (proyecto) en móvil, 100 en escritorio; 100 en accesibilidad, buenas prácticas y SEO.

## 8. Build y despliegue

```
npm run build
  ├─ next build                       → out/ (HTML, JS, CSS, imágenes)
  └─ postbuild: flatten-segments.mjs  → copia segmentos RSC a nombres planos
```

| Destino | Cómo | basePath |
|---|---|---|
| Homelab | `git push homelab main`; un hook en el servidor hace el build y Caddy lo sirve. | vacío (raíz) |
| GitHub Pages | `sh scripts/publish-github.sh "mensaje"`; Actions corre `.github/workflows/pages.yml`. | `/KimmothyPortfolio` |

Sobre `flatten-segments.mjs`: en este equipo (Windows) Next guardaba los segmentos de navegación en carpetas, pero el navegador los pedía con nombre plano y daban 404 al pasar de una página a otra. El script copia cada uno a su nombre plano. Se ejecuta siempre; donde los archivos planos ya existen, no cambia nada.

El workflow le pasa a Next dos variables: `NEXT_PUBLIC_SITE_URL` (URL completa, para las etiquetas Open Graph) y `NEXT_PUBLIC_BASE_PATH` (la subcarpeta). Por eso las rutas a `public/` pasan por `asset()`.

## 9. Pruebas

`tests/` contiene pruebas de Playwright que abren el sitio construido en un navegador real:

| Archivo | Qué comprueba |
|---|---|
| `smoke.spec.ts` | Que cada página responde 200, tiene un solo h1 y pasa axe sin violaciones serias o críticas. |
| `home-filter.spec.ts` | El filtro de proyectos, el aviso de "Copiar correo" y que los enlaces internos a proyectos existen. |
| `case-lens.spec.ts` | La lente "Solo lo medido" en la página de proyecto. |
| `copy-and-cv.spec.ts` | Que los dos CVs responden como PDF. |
| `overflow.spec.ts` | Que nada se desborde a lo ancho en móvil. |
| `motion.spec.ts` | Entradas con movimiento activado, el logo 3D y la navegación de ida y vuelta. |

La configuración (`playwright.config.ts`) corre con movimiento reducido por defecto, para que las pruebas lean el estado final sin esperar animaciones; `motion.spec.ts` lo desactiva a propósito. Usa el Chrome instalado en el equipo (`channel: 'chrome'`). El perfil "mobile" es Chrome de escritorio a 360 px de ancho, sin emulación táctil.

## 10. Por dónde empezar a leer

1. `src/app/layout.tsx` y `src/app/page.tsx`: el esqueleto.
2. `src/content/types.ts` y `src/content/projects.ts`: la forma de los datos.
3. `src/components/home/Projects.tsx`: un componente de cliente con estado (filtro), fácil de seguir.
4. `src/app/proyectos/[slug]/page.tsx` y `src/components/case/`: rutas dinámicas y composición.
5. `src/app/globals.css` y `motion.css`: el sistema visual.
6. Al final, `HeroLogo.tsx` y `xiii-scene.ts`: carga diferida y 3D.
