/**
 * el-desvan.tsx · caso de estudio: El Desván (cliente real)
 *
 * Qué hace: contenido completo de la página del caso El Desván: marca, carta, empaque y web para una
 * cafetería con librería en Guadalupe, Zacatecas.
 * Dónde se usa: src/content/proyectos/index.ts (slug 'el-desvan'). Se muestra en /proyectos/el-desvan/.
 * Cómo funciona:
 *   - Exporta por defecto Body, un componente que devuelve CaseShell con los datos del caso.
 *   - CaseShell pone la barra superior, la portada, el índice de pasos y la tarjeta "Siguiente proyecto".
 *     Este archivo solo pone el contenido.
 *   - summary: las cuatro celdas de la portada (Problema, Mi papel, Decisión clave y Resultado).
 *   - steps: el índice. Cada id debe coincidir con el id de un <Step>.
 *   - Step: un paso numerado. Claim: una afirmación con su etiqueta (kind: dato, idea o curso).
 *     Gap: algo pendiente. Figure: imagen con pie. Numbers: cifras grandes. Sub: subtítulo dentro de un paso.
 *   - Las rutas de imagen empiezan con /img/ y pasan por asset() en el componente Figure.
 * Ojo: los <p> sueltos no llevan etiqueta; revisa que cada afirmación tenga Claim.
 */

import { getProject } from '@/content/projects';
import { CaseShell, Claim, Facts, Figure, FigureRow, Gap, Numbers, Step, Sub } from '@/components/case';

// Proyecto de projects.ts. El ! dice a TypeScript que existe (se garantiza con el slug).
const project = getProject('el-desvan')!;

// Índice del caso. id debe coincidir con el id de cada <Step>; label es el texto del índice.
const steps = [
  { id: 'problema', label: 'Problema' },
  { id: 'quien', label: 'A quién afecta' },
  { id: 'investigacion', label: 'Qué investigué' },
  { id: 'decisiones', label: 'Qué decidí y por qué' },
  { id: 'prueba', label: 'Cómo lo probé' },
  { id: 'cambio', label: 'Qué cambió' },
];

/** Página del caso. Body es el componente que carga la ruta /proyectos/el-desvan/. */
export default function Body() {
  return (
    <CaseShell
      project={project}
      lede="Marca, sistema de diseño, carta, empaque y web para una cafetería con librería en Guadalupe, Zacatecas."
      steps={steps}
      // summary: el texto de las cuatro celdas de la portada. decision y result llevan etiqueta porque son afirmaciones.
      summary={{
        problem: 'Cada pieza se veía de un lugar distinto. No había reglas.',
        role: 'Todo el diseño, solo. Investigación, marca, impresos y web.',
        decision: (
          <Claim kind="dato" as="p">
            El color principal medía 2.41:1. Lo cambié por uno de 6.92:1. <a href="#decisiones">Ir a la decisión</a>
          </Claim>
        ),
        result: (
          <>
            <Claim kind="dato" as="p">Aprobado el 20 nov. 2026.</Claim>
            <Claim kind="curso" as="p">Prueba con 5 personas en curso.</Claim>
          </>
        ),
      }}
    >
      {/* Facts: la ficha de datos del proyecto (etiqueta y valor) */}
      <Facts
        items={[
          {
            label: 'Entregables',
            value: 'Brand book de 30 páginas, carta A5, fichas de temporada, etiqueta, caja y web en React.',
          },
        ]}
      />
      {/* eager: la primera imagen de la página se carga de inmediato */}
      <Figure
        src="/img/desvan-mock-menu.webp"
        alt="Carta A5 de El Desván con una ficha de temporada colgada de una argolla de latón"
        width={1280}
        height={828}
        eager
      />

      {/* Paso 01. Step recibe id (ancla y índice), n (número), kicker (etiqueta chica) y title. */}
      <Step id="problema" n="01" kicker="Problema" title="La marca se veía distinta en cada pieza">
        <p>El cliente describió tres problemas al empezar:</p>
        <ul>
          <Claim kind="dato" as="li">No había una tipografía fija, así que cada pieza parecía de un lugar distinto.</Claim>
          <Claim kind="dato" as="li">El logo llevaba el subtítulo viejo, “Café / Lectura”, aunque el nombre oficial ya era “Libros y café”.</Claim>
          <Claim kind="dato" as="li">Las fotos no mostraban ni la vajilla de cerámica ni el espacio, que es lo que diferencia al lugar.</Claim>
        </ul>
        <p>El local además estaba en obra, así que la marca tenía que funcionar en el espacio físico, en papel y en pantalla al mismo tiempo.</p>
        <Figure
          src="/img/desvan-portada.webp"
          alt="Portada del brand book de El Desván: isotipo de una taza que sale de un libro abierto, sobre fondo azul noche con estrellas"
          width={1280}
          height={905}
          caption="Portada del brand book v1.2. El isotipo (una taza que sale de un libro) ya existía; conservé su geometría."
        />
      </Step>

      {/* Paso 02 */}
      <Step id="quien" n="02" kicker="A quién afecta" title="Al equipo que aplica la marca y a quien busca el local">
        <Claim kind="dato">
          <strong>El equipo del negocio.</strong> Son quienes hacen las publicaciones, piden impresiones y cambian la carta.
          Sin reglas claras, cada pieza nueva se hacía desde cero.
        </Claim>
        <Claim kind="idea">
          <strong>Quien llega por primera vez.</strong> Antes de ir quiere saber qué hay, si está abierto y cómo llegar. Eso lo
          busca en el celular.
        </Claim>
        <p>
          Hice una lista de públicos posibles: lectores, estudiantes, gente que trabaja a distancia, parejas y curiosos del
          café de especialidad.
        </p>
        <Claim kind="idea">
          Ninguno está validado todavía. Los usé solo para decidir qué tono y qué contenido probar primero.
        </Claim>
      </Step>

      {/* Paso 03. Sub es un subtítulo dentro del paso; Gap marca algo que no se hizo. */}
      <Step id="investigacion" n="03" kicker="Qué investigué" title="Los planos del local, lo que dijo el cliente y lo que faltaba">
        <Sub>Inventario del espacio</Sub>
        <Claim kind="dato">
          Revisé los planos y renders del estudio de arquitectura que remodela el local. De ahí salieron los elementos que la
          marca podía usar: una banca capitonada azul con librería encima, una pérgola de madera a dos aguas (el “desván”
          hecho arquitectura), un techo de cielo estrellado y una barra verde menta.
        </Claim>
        <Sub>Un hallazgo en los planos</Sub>
        <Claim kind="dato">
          Una de las láminas de carpintería, la del frente de barra, todavía llevaba el sello con el subtítulo viejo “Café /
          Lectura”. Lo dejé marcado en el brief para que se cambie antes de fabricar la pieza.
        </Claim>
        <Sub>Preguntas abiertas para el cliente</Sub>
        <p>
          Antes de diseñar la carta y los mensajes necesitaba saber si los libros se venden o solo se leen ahí, si hay Wi-Fi y
          enchufes, si habrá eventos y qué horario tendrán. Cada respuesta cambiaba a quién le habla la marca.
        </p>
        <Gap title="Lo que no hice:">
          hablar con clientes del lugar. Todo lo que sé de los usuarios viene del cliente y de los planos. Por eso estoy
          haciendo una prueba de la web con 5 personas (paso 05).
        </Gap>
      </Step>

      {/* Paso 04. Numbers muestra cifras grandes; tone "bad" marca la cifra que estaba mal medida. */}
      <Step id="decisiones" n="04" kicker="Qué decidí y por qué" title="Cuatro decisiones y sus razones">
        <Numbers
          label="Contraste del color aqua"
          items={[
            { value: '7.10:1', text: 'lo que decía el documento' },
            { value: '2.41:1', text: 'lo que medía el aqua', tone: 'bad' },
            { value: '6.92:1', text: 'el azul tintero que lo reemplazó' },
          ]}
        />

        <Sub>1. Corregí un contraste que estaba mal calculado</Sub>
        <Claim kind="dato">
          En la versión 1.1 el color principal pasó a un azul aqua (<code>#4DA6B5</code>), elegido para no parecerse a la
          competencia local, y la nota de cambios decía que tenía un contraste de 7.10:1 sobre el fondo crema. Cuando lo revisé
          con la fórmula de WCAG 2.1 daba 2.41:1. Con eso no se lee texto, ni siquiera grande.
        </Claim>
        <Claim kind="dato">
          Mantuve el aqua, pero solo como acento para formas y fondos, y el texto de marca pasó a un azul tintero (
          <code>#315273</code>, 6.92:1). Después verifiqué los 27 pares de color del manual y marqué cuáles no se pueden usar
          como texto.
        </Claim>
        <Figure
          src="/img/desvan-contraste.webp"
          alt="Página del brand book con 27 combinaciones de texto y fondo, cada una con su ratio de contraste y si cumple AA, AAA o no se debe usar"
          width={1280}
          height={905}
          caption="La página de contraste del brand book. Las combinaciones marcadas “No usar” están ahí a propósito, para que el equipo sepa qué evitar."
        />

        <Sub>2. “Libros y café”, en ese orden</Sub>
        <Claim kind="dato">
          Retiré “Café / Lectura” y dejé un solo descriptor. Los libros van primero porque es lo que distingue al lugar; el café
          es lo que cualquiera ya espera encontrar en una cafetería.
        </Claim>

        <Sub>3. Una carta que no hay que reimprimir cada temporada</Sub>
        <Claim kind="dato">
          La carta es una base A5 de plástico con las bebidas fijas, y los especiales van en fichas tipo biblioteca colgadas de
          una argolla de latón. Cuando cambia la temporada solo se imprime una ficha nueva. La idea de la ficha también conecta
          con los libros.
        </Claim>
        {/* FigureRow: dos o tres figuras lado a lado; en celular se apilan */}
        <FigureRow>
          <Figure
            src="/img/desvan-menu-a5.webp"
            alt="Página del brand book con la carta A5 por ambas caras y sus especificaciones de impresión"
            width={1280}
            height={905}
            caption="Carta A5 por ambas caras, con material y acabados para la imprenta."
          />
          <Figure
            src="/img/desvan-fichas.webp"
            alt="Página del brand book con las fichas de temporada colgadas de la argolla"
            width={1280}
            height={905}
            caption="Fichas de temporada que se cuelgan de la argolla."
          />
        </FigureRow>

        <Sub>4. En la web, primero lo que la gente necesita para ir</Sub>
        <Claim kind="dato">
          La portada dice si el local está abierto en este momento, con la hora de Zacatecas. La sección de visita resalta el
          horario de hoy y abre el mapa con un toque. No puse teléfono porque el negocio no tiene uno oficial, y el que aparece
          en su ficha de Google no es suyo. Falta pedir que lo quiten.
        </Claim>
        <Claim kind="idea">
          Que estas tres cosas (la carta, saber si está abierto y cómo llegar) son lo que más busca alguien antes de ir. Es
          justo lo que mide la prueba del paso 05.
        </Claim>
        <Gap label="Pendiente">Capturas de la web en celular y escritorio.</Gap>
      </Step>

      {/* Paso 05 */}
      <Step id="prueba" n="05" kicker="Cómo lo probé" title="Con el cliente, con mediciones y, ahora, con personas">
        <Sub>Rondas con el cliente</Sub>
        <Claim kind="dato">
          Tres versiones del brand book (v1.0, v1.1 y v1.2). En la v1.1 cambió el color principal; en la v1.2 se rehízo la caja
          de sándwich a 100 × 60 × 100 mm y se corrigieron detalles de la carta y las fichas.
        </Claim>

        <Sub>Revisión técnica de la web</Sub>
        <Claim kind="dato">Lighthouse sobre el build local:</Claim>
        <Numbers
          label="Puntajes de Lighthouse sobre el build local"
          items={[
            { value: '91', text: 'Rendimiento en celular' },
            { value: '100', text: 'Accesibilidad' },
            { value: '100', text: 'Buenas prácticas' },
            { value: '100', text: 'SEO' },
          ]}
        />
        <Claim kind="dato">
          También revisé que no se desborde a 360 px, que todo funcione con teclado y que con “reducir movimiento” la página
          quede quieta. Una revisión de accesibilidad asistida por IA encontró 15 problemas: entre ellos un texto con contraste
          de 4.20:1 que subí a 5.26:1, el foco invisible sobre la portada y pestañas sin soporte de teclado. Los corregí todos.
        </Claim>

        <Sub>Prueba con usuarios</Sub>
        {/* Gap: prueba pendiente. Sus resultados todavía no existen, así que no hay cifras. */}
        <Gap title="Prueba moderada con 5 personas y 3 tareas:">
          encontrar una bebida en la carta, saber si el local está abierto ahora y llegar al local. Voy a medir si completan
          cada tarea, cuánto tardan y dónde dudan. Aquí van a ir los resultados reales, el problema que más se repita y el
          antes y el después de lo que corrija.
        </Gap>
      </Step>

      {/* Paso 06: qué cambió. Las figuras muestran el resultado: web, caja y etiqueta. */}
      <Step id="cambio" n="06" kicker="Qué cambió" title="Una marca que el equipo puede aplicar sin mí">
        <FigureRow>
          <Figure
            src="/img/desvan-web-hero.webp"
            alt="Portada de la web de El Desván en escritorio: el nombre en serif sobre un cielo nocturno, el horario de hoy y los botones Ver la carta y Cómo llegar"
            width={1440}
            height={900}
            caption="La web en escritorio y en celular. La portada muestra primero si está abierto hoy y cómo llegar."
          />
          <Figure
            src="/img/desvan-web-movil.webp"
            alt="Portada de la web de El Desván en un celular: horario de hoy y botones Ver la carta y Cómo llegar"
            width={780}
            height={1688}
            phone
          />
        </FigureRow>
        <ul>
          <Claim kind="dato" as="li">El cliente aprobó la entrega completa el 20 de noviembre de 2026.</Claim>
          <Claim kind="dato" as="li">
            Los archivos de la carta, la etiqueta y la caja quedaron listos para imprenta, en CMYK y con troquel.
          </Claim>
          <Claim kind="dato" as="li">
            El manual dice qué combinaciones de color se pueden usar como texto, así que cualquier pieza nueva parte de reglas
            y no de cero.
          </Claim>
        </ul>
        <Gap label="Pendiente">La web todavía no está publicada; falta el dominio del cliente.</Gap>
        <FigureRow>
          <Figure
            src="/img/desvan-mock-caja.webp"
            alt="Mockup de la caja de sándwich de El Desván en dos versiones, azul y crema"
            width={1280}
            height={693}
            caption="Caja de sándwich, versión final de 100 × 60 × 100 mm."
          />
          <Figure
            src="/img/desvan-mock-etiqueta.webp"
            alt="Mockup de la etiqueta de café molido de El Desván sobre una bolsa"
            width={1280}
            height={1223}
            caption="Etiqueta para el café molido."
          />
        </FigureRow>

        <Sub>Lo que haría distinto</Sub>
        <p>
          Hablaría con clientes antes de definir los públicos, no después. Y revisaría los contrastes desde el primer borrador:
          el error del 7.10 llegó hasta la versión 1.1.
        </p>
      </Step>
    </CaseShell>
  );
}
