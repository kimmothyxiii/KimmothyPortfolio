# Portafolio de Alejandro Rincón (v2)

Sitio personal de diseño UI/UX. Es un sitio estático: se genera una vez con Next.js y el resultado (HTML, CSS, JS e imágenes en `out/`) se sube a cualquier servidor, sin backend.

- En línea: https://kimmothyxiii.github.io/KimmothyPortfolio/
- En casa (homelab): http://portafolio-v2.internal
- Diseño en Figma: https://www.figma.com/design/5YgJFbo9I01XAoW46pTqon

Si es la primera vez que abres el código, lee después [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): explica cómo se conectan las piezas y por dónde empezar a leer.

## Requisitos

- Node.js 22 o superior (incluye `npm`).
- Para las pruebas: Google Chrome instalado en el equipo (la configuración usa `channel: 'chrome'`).

## Comandos

Todos se corren desde esta carpeta (`web/`).

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (solo la primera vez o si cambia `package.json`). |
| `npm run dev` | Servidor de desarrollo en http://localhost:8720. Recarga al guardar. |
| `npm run build` | Genera el sitio estático en `out/`. Al terminar corre `scripts/flatten-segments.mjs` solo. |
| `npm start` | Sirve `out/` en http://localhost:8721 para ver el resultado final. |
| `npm run typecheck` | Revisa los tipos de TypeScript sin generar nada. |
| `npm test` | Pruebas de Playwright: navegación, accesibilidad (axe), desbordes en móvil, animaciones. Necesita un `build` previo. |

## Stack

| Pieza | Para qué |
|---|---|
| Next.js 16 (App Router) | Rutas por carpetas en `src/app/` y export estático (`output: 'export'`). |
| React 19 + TypeScript | Componentes con tipos estrictos. |
| CSS Modules + `globals.css` | Cada componente tiene su `.module.css`; los colores, tipos y tiempos son variables CSS globales (tokens). |
| three.js | Solo el logo XIII en 3D del inicio. Se carga tarde y es opcional: sin WebGL se ve el logo plano. |
| Playwright + axe-core | Pruebas de extremo a extremo y de accesibilidad. |

No hay Tailwind, ni librería de componentes, ni librería de animación: todo el movimiento es CSS y un poco de JS propio.

## Carpetas

```
web/
├─ src/
│  ├─ app/            rutas, layout y estilos globales (tokens y movimiento)
│  ├─ components/     piezas de interfaz
│  │  ├─ home/        secciones del inicio y el logo 3D
│  │  └─ case/        plantilla de la página de cada proyecto
│  ├─ content/        textos y datos de los proyectos (aquí se edita el contenido)
│  └─ lib/            utilidades (asset: prefijo de rutas para GitHub Pages)
├─ public/            archivos que se copian tal cual: imágenes y CVs en PDF
├─ scripts/           tareas de build y publicación
├─ tests/             pruebas de Playwright
├─ docs/              arquitectura y el canvas de diseño aprobado
└─ BLUEPRINT.md       plan original y reglas de contenido y UI
```

## Cambios frecuentes

- **Editar un texto de un proyecto:** `src/content/proyectos/<slug>.tsx`. Los datos de la tarjeta (nombre, estado, portada) están en `src/content/projects.ts`.
- **Añadir un proyecto:** pasos en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md#añadir-un-proyecto).
- **Cambiar un color, tipografía o duración:** variables al inicio de `src/app/globals.css`. Cambia el token y se actualiza en todo el sitio.
- **Añadir una imagen:** guárdala en `public/img/` en WebP. En `projects.ts` y en `<Figure src=…>` escribe la ruta tal cual (`/img/nombre.webp`): esos componentes ya llaman a `asset()`. Solo si escribes tú un `<img>` o `<a>` a mano, envuélvela con `asset('/img/nombre.webp')` (ver abajo por qué).

## Reglas de contenido

- Nada de usuarios, cifras ni testimonios inventados.
- Cada afirmación de un caso lleva etiqueta: **Dato** (medido), **Idea** (hipótesis) o **En curso**.
- "Resultado" solo en proyectos entregados o en uso; en los demás la ficha dice "Objetivo".

## Publicar

1. `npm run build` y `npm test` (deben pasar todas).
2. Haz commit de los cambios en `main`.
3. Homelab: `git push homelab main` (un hook en el servidor construye y publica).
4. GitHub Pages: `sh scripts/publish-github.sh "mensaje"`. Sube un solo commit limpio con autor `kimmothyxiii` y el correo noreply de GitHub, así el historial y el correo personal no salen de casa. GitHub Actions (`.github/workflows/pages.yml`) construye y publica.

### Por qué existe `asset()`

GitHub Pages sirve el sitio en una subcarpeta (`/KimmothyPortfolio/`), el homelab en la raíz. Next.js añade ese prefijo (`basePath`) a sus propios enlaces, pero no a las rutas que escribimos a mano hacia `public/` (por ejemplo `src="/img/logo.svg"`). `asset()` en `src/lib/asset.ts` lo añade. Regla: toda ruta a un archivo de `public/` pasa por `asset()` una sola vez. Las tarjetas (`Projects.tsx`), las figuras (`parts.tsx`), el Header y los enlaces al CV ya lo hacen; si lo aplicas otra vez, el prefijo se duplica y la imagen da 404 en GitHub Pages.

La única excepción son las imágenes de `metadata` (Open Graph): `metadataBase` ya incluye el prefijo y se duplicaría.
