/**
 * kimmothyxiii.tsx · caso de estudio: KimmothyXIII (marca personal, en uso)
 *
 * Qué hace: contenido completo de la página del caso de la identidad del canal de Brawlhalla KimmothyXIII:
 * un logo, un color de marca (morado), un ángulo de 13 grados y dos modos de uso (Calma y Furia).
 * Dónde se usa: src/content/proyectos/index.ts (slug 'kimmothyxiii'). Se muestra en /proyectos/kimmothyxiii/.
 * Cómo funciona:
 *   - Exporta por defecto Body, que devuelve CaseShell con los datos del caso.
 *   - Este caso usa menos pasos que los otros (cuatro): el índice se pasa inline en el JSX.
 *   - Step: un paso numerado. Claim: afirmación con su etiqueta. Gap: algo pendiente (con label opcional).
 *   - Facts: ficha de datos. Note: nota final, sin etiqueta.
 * Ojo: el caso cita métricas (CTR y retención) como pendientes. No poner cifras hasta tenerlas de YouTube Studio.
 */

import { getProject } from '@/content/projects';
import { CaseShell, Claim, Facts, Figure, FigureRow, Gap, Note, Step, Sub } from '@/components/case';

// Proyecto de projects.ts. El ! dice a TypeScript que existe (se garantiza con el slug).
const project = getProject('kimmothyxiii')!;

/** Página del caso. Body es el componente que carga la ruta /proyectos/kimmothyxiii/. */
export default function Body() {
  return (
    <CaseShell
      project={project}
      lede="Mi identidad para el canal de Brawlhalla. Definí un logo, un solo color de marca y dos modos: uno tranquilo para lo que se lee y otro fuerte para los momentos clave."
      summary={{
        problem: 'Cada pieza del canal se veía distinta.',
        role: 'Marca, sistema y piezas',
        decision: 'Un logo que se lee en pequeño, un solo color de marca, un ángulo de 13° y dos modos de uso.',
        result: (
          <>
            <Claim kind="dato" as="div">Ya la usan 4 miniaturas, un carrusel y el banner.</Claim>
            <Claim kind="curso" as="div">Medir CTR antes y después.</Claim>
          </>
        ),
      }}
      steps={[
        { id: 'problema', label: 'Problema' },
        { id: 'decisiones', label: 'Qué decidí y por qué' },
        { id: 'aplicado', label: 'Dónde lo apliqué' },
        { id: 'prueba', label: 'Cómo lo mido' },
      ]}
    >
      {/* Facts: "Métricas" lleva un Gap dentro: las métricas están pendientes. */}
      <Facts
        items={[
          { label: 'Aprobada', value: '17 de noviembre de 2026' },
          { label: 'Piezas', value: '4 miniaturas, un carrusel y el banner' },
          { label: 'Métricas', value: <Gap label="Pendiente">Medir CTR y retención en YouTube Studio.</Gap> },
        ]}
      />

      {/* las cuatro miniaturas de las guías, en dos filas de dos */}
      <FigureRow>
        <Figure
          src="/img/yt-gu02.webp"
          alt="Miniatura de la guía GU02, Offstage"
          width={1280}
          height={720}
        />
        <Figure
          src="/img/yt-gu03.webp"
          alt="Miniatura de la guía GU03, mecánica por rango"
          width={1280}
          height={720}
        />
      </FigureRow>
      <FigureRow>
        <Figure
          src="/img/yt-gu04.webp"
          alt="Miniatura de la guía GU04, ganarle a cada arma"
          width={1280}
          height={720}
        />
        <Figure
          src="/img/yt-gu05.webp"
          alt="Miniatura de la guía GU05, mentalidad"
          width={1280}
          height={720}
        />
      </FigureRow>
      <Claim kind="dato">Miniaturas de las guías GU02 a GU05. El arte del juego es de Brawlhalla (Blue Mammoth Games).</Claim>

      {/* Paso 01. Ideas que todavía no se midieron. */}
      <Step id="problema" n="01" kicker="Problema" title="Cada pieza del canal se veía distinta">
        <Claim kind="dato">Cada pieza del canal se veía distinta: otra letra, otro color, otra composición.</Claim>
        <Claim kind="idea">En un feed lleno de videos del mismo juego, nada decía que eran míos.</Claim>
        <Claim kind="idea">Si todas las piezas comparten logo, color y ángulo, se reconocen antes de leer el título. No lo he medido.</Claim>
      </Step>

      {/* Paso 02. Decisiones: logo, color y modos. */}
      <Step id="decisiones" n="02" kicker="Qué decidí y por qué" title="XIII, un morado y 13°">

        <Sub>Un logo que se lee en pequeño</Sub>
        <Claim kind="dato">XIII significa renacer. El logo son cinco trazos y un tajo de tinta a 13°. Probé tres familias de bocetos (Filo, Bloque y Tinta), cada una en tamaño grande, mediano y de avatar, porque el logo tenía que leerse en los tres.</Claim>
        <Figure
          src="/img/xiii-bocetos.webp"
          alt="Lámina con tres familias de bocetos del logo XIII, cada una en tamaño grande, mediano y de avatar"
          width={1280}
          height={720}
          caption="Bocetos del logo antes de llegar a la versión final."
        />

        <Sub>Un solo color de marca</Sub>
        <Claim kind="dato">El morado es el único color propio. El rojo y el azul hielo aparecen solo con significado: Furia y Calma.</Claim>

        <Sub>Dos modos</Sub>
        <Claim kind="dato">Calma, para lo que se lee con tiempo: guías, carruseles y este portafolio. Furia, para los momentos clave de un video. El ángulo de 13° se repite en ambos, en textos e imágenes.</Claim>
      </Step>

      {/* Paso 03. Dónde se aplicó: la aprobación y las piezas. */}
      <Step id="aplicado" n="03" kicker="Dónde lo apliqué" title="Banner, carrusel y miniaturas">
        <Claim kind="dato">La marca se aprobó el 17 de noviembre de 2026 y desde entonces la usan las miniaturas de las guías GU02 a GU05, un carrusel de TikTok y el banner del canal.</Claim>
        <FigureRow>
          <Figure
            src="/img/yt-banner.webp"
            alt="Banner del canal: logo XIII y el nombre KimmothyXIII con un tajo morado y un personaje de Brawlhalla"
            width={1600}
            height={900}
            caption="Banner del canal."
          />
          <Figure
            src="/img/yt-carrusel.webp"
            alt="Portada de un carrusel vertical: 5 errores que te estancan, con el tajo morado"
            width={540}
            height={960}
            caption="Portada de un carrusel de TikTok."
          />
        </FigureRow>
      </Step>

      {/* Paso 04. Sin datos todavía: el Gap evita escribir cifras. */}
      <Step id="prueba" n="04" kicker="Cómo lo mido" title="Todavía no hay datos">
        <Gap label="Pendiente">Comparar el CTR y la retención de los videos antes y después de la marca. No pongo números hasta tenerlos de YouTube Studio.</Gap>
      </Step>
      {/* Note: aviso sobre el arte del juego (marca de Blue Mammoth Games / Ubisoft) */}
      <Note>Brawlhalla es marca de Blue Mammoth Games / Ubisoft. Uso el arte del juego como creador de contenido.</Note>
    </CaseShell>
  );
}
