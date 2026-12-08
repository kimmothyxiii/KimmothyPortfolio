# Blueprint · Portfolio v2 (Next.js)

Plan de Opus. Haiku construye, Sonnet audita. Diseño aprobado: `docs/canvas/Main.dc.html` (inicio) y `docs/canvas/CasoDesvan.dc.html` (página de proyecto). Son prototipos con estilos inline: tradúcelos a CSS Modules con los tokens de `src/app/globals.css`, nunca hex sueltos.

## Stack
Next.js 16 (App Router, `output: 'export'`, `trailingSlash`), React 19, TypeScript estricto, CSS Modules + variables globales. Sin Tailwind, sin librerías de UI, sin librería de animación. Fuentes locales con `next/font/local` (ya en `layout.tsx`). Imágenes en `public/img/` con `<img>` y `width`/`height` reales (lee las dimensiones del archivo si dudas).

## Lo que ya existe (no lo reescribas)
- `src/app/globals.css`: tokens, `.wrap`, `.display`, `.serif`, `.muted`, `.light`, `.btn`, `.btn--primary|--light|--s`, `.section`, `.section-title`, `.sr-only`.
- `src/app/layout.tsx`, `Header`, `Footer` (es la sección Contacto, `id="contacto"`), `CopyEmail`, `Tag`, `StatusBadge`.
- `src/content/types.ts`, `src/content/projects.ts` (registro de los 4 proyectos, `getProject`, `nextProject`, `SKILL_LABELS`, `CV`).
- `src/components/case/index.tsx`: CONTRATO de la página de proyecto. Las firmas exportadas no cambian.
- Ruta `src/app/proyectos/[slug]/page.tsx` y `src/content/proyectos/index.ts`.

## Reglas de contenido (duras)
- Nada inventado: ni cifras, ni usuarios, ni citas, ni fechas. Los textos salen del sitio actual `../sitio/casos/*.html` y de `../sitio/index.html`. Si falta algo, `[PENDIENTE: qué]` visible.
- Vocabulario: "proyecto" (nunca "caso" en la interfaz). Etiquetas: Dato, **Idea** (antes Hipótesis), En curso. Estados: Entregado, En desarrollo, Prototipo, En uso.
- Español de México, frases cortas, sin adjetivos de relleno, sin "no es X, es Y", sin emojis, sin flechas decorativas (solo "Siguiente proyecto" y "volver").
- Etiquetas mono en mayúsculas SOLO en `Tag` y `StatusBadge`. Los demás rótulos van en DM Sans normal.

## Reglas de UI (duras)
- Accesibilidad: un `h1` por página, jerarquía de títulos sin saltos, `button` para acciones y `a` para navegar, `aria-pressed` en botones de alternar, `aria-live` para contadores, foco visible, objetivos ≥ 44 px, `alt` útil (vacío si es decorativa), contraste AA (los tokens ya cumplen; no inventes colores).
- Funciona a 360 px sin scroll horizontal. Flex/grid con `flex-wrap` y `minmax(min(100%, X), 1fr)`.
- Movimiento: ver la sección "Movimiento (v2.1)" al final; manda sobre esta línea.
- Color de proyecto (`project.tint`) solo como fondo de imagen/portada, nunca en texto.

## Inicio (agente A) · `src/app/page.tsx` + `src/components/home/*`
Orden y contenido exactos del canvas `Main.dc.html`: Hero (Zacatecas, MX; h1; frase serif; una línea; 2 botones; 3 cifras en `dl`) → Proyectos (`id="proyectos"`, cliente: filtro por habilidad con `aria-pressed`, contador `aria-live`, vista Tarjetas/Lista; tarjeta destacada a lo ancho cuando el filtro es Todos; imagen de celular entera sobre el color del proyecto; enlace a `/proyectos/<slug>/`) → En curso (2 estudios, `role="progressbar"` con aria-valuenow) → Habilidades (`id="habilidades"`, frase, "Lo decido yo" / "La IA acelera", herramientas en `dl`) → Cómo trabajo (`id="como-trabajo"`, fondo `.light`, sobre mí, leyenda de etiquetas usando `Tag`, proceso en 6 pasos). El contacto ya es el `Footer`.
Sin `Header` propio ni toast propio: usa los existentes.

## Página de proyecto (agente B) · `src/components/case/*`
Implementa el contrato según `CasoDesvan.dc.html`:
- `CaseShell`: (1) barra fija bajo el header (`top: var(--header-h)`) con "Todos los proyectos" (`/#proyectos`), "Proyecto 01 · Nombre · <paso actual>", botón "Hablemos de este proyecto" (`/#contacto`... usa `#contacto`, el Footer está en la misma página) y barra de progreso de lectura (scroll real, `aria-hidden`); (2) portada con fondo `project.tint`, kicker (tipo · fecha · tiempo de lectura), h1 `.display`, resumen en 4 celdas `dl`; (3) cuerpo `.light` con índice fijo a la izquierda (estático en < 900 px) cuyo paso activo lo marca un IntersectionObserver (`aria-current="step"`), y la lente "Resaltar: Todo el proyecto / Solo lo medido / Lo que falta probar" (botones `aria-pressed`) que atenúa al 30 % los `[data-evidence]` que no aplican (dato se ve en "medido"; idea y curso se ven en "falta probar"); (4) al final, tarjeta "Siguiente proyecto" (`nextProject`) y tarjeta "¿Preguntas? Escríbeme" (`#contacto`).
- `Step`, `Claim`, `Gap`, `Figure`, `FigureRow`, `Numbers`, `Sub` con estilos del canvas. Mantén las firmas. `CaseShell` puede ser componente cliente o tener partes cliente.
- Escribe además `src/content/proyectos/el-desvan.tsx` portando `../sitio/casos/el-desvan.html` completo (6 pasos: problema, a quién afecta, qué investigué, qué decidí, cómo lo probé, qué cambió), con las figuras del sitio actual.

## Contenido (agente C) · `src/content/proyectos/{gymstars,menu-digital,kimmothyxiii}.tsx`
Porta `../sitio/casos/<slug>.html` usando SOLO el contrato (`CaseShell`, `Step`, `Claim`, `Gap`, `Figure`, `FigureRow`, `Numbers`, `Sub`). Cada afirmación con su `Claim` (Hipótesis → `idea`). No toques `components/`.

## Pruebas (agente D) · `playwright.config.ts`, `tests/*`
Playwright con el Chrome instalado (`channel: 'chrome'`), servidor `npx serve out -l 8721` (añade `serve` a devDependencies si hace falta). Pruebas: todas las rutas responden y tienen un solo h1; axe sin violaciones serias/críticas en `/` y en las 4 páginas de proyecto; sin scroll horizontal a 360 px; el filtro de proyectos cambia el contador; el botón de copiar correo muestra el aviso; la lente atenúa elementos; los PDF del CV existen. No toques `src/`.

## Verificación de cada agente
Solo `npm run typecheck` (tus archivos sin errores). NO ejecutes `npm run build`, `dev` ni las pruebas: los agentes trabajan a la vez en esta carpeta y Opus compila al final. No hagas commit; no instales dependencias fuera de tu tarea; no toques archivos de otro agente.

## Movimiento (v2.1, 2026-12-07)
Sensación general: **premium**. Llega rápido y frena largo, recorridos cortos (16-24 px), nada rebota salvo piezas pequeñas. Fuente: skill `motion-principios`.

- Tokens en `globals.css`: `--ease-out` (entradas), `--ease-out-soft` (texto y hovers), `--ease-in` (salidas, ~70 % de la entrada), `--ease-in-out`, `--ease-back` (solo chips, iconos y pills), `--dur-micro` 160 ms, `--dur-s` 280 ms, `--dur-m` 500 ms, `--dur-l` 700 ms. Nunca `linear` ni `ease` a secas; nunca hex ni curvas sueltas.
- Solo `transform` y `opacity` (y `color`/`background-color`/`border-color` en hovers). Nunca `width`, `height`, `top`, `left`, `box-shadow` animados.
- Con `prefers-reduced-motion: reduce` todo queda en su estado final (ya hay una regla global). Sin JS todo se ve: los estados ocultos solo existen bajo `html.js`.
- Hover solo con `@media (hover: hover)`; en táctil no hay estados pegados.
- Grupos con stagger de 60 ms (variable `--i`), total ≤ 600 ms.
- **Hero:** logo XIII en 3D (three.js, solo aquí) con parallax al mouse, flotación lenta y pausa fuera de pantalla. Una sola cosa protagonista: el texto del hero entra una vez y se queda quieto.
- Prohibido: scroll secuestrado, cursor personalizado, glow por todas partes, animar en bucle fuera del hero.
