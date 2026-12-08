/**
 * menu-digital.tsx · caso de estudio: Menú digital (micro app, prototipo)
 *
 * Qué hace: contenido completo de la página del caso del menú digital: una carta en el celular donde el cliente
 * arma su pedido y lo manda por WhatsApp ya escrito. Un solo código sirve a varios negocios. El primero es El Desván.
 * Dónde se usa: src/content/proyectos/index.ts (slug 'menu-digital'). Se muestra en /proyectos/menu-digital/.
 * Cómo funciona:
 *   - Exporta por defecto Body, que devuelve CaseShell con los datos del caso.
 *   - summary, steps y lede van como props. Aquí el índice (steps) va inline en el JSX.
 *   - Step: un paso numerado. Claim: afirmación con su etiqueta (kind: dato, idea o curso).
 *     Gap: algo pendiente. Sub: subtítulo dentro de un paso.
 *   - Facts: la ficha de datos del proyecto.
 * Ojo: el prototipo se ha probado con un solo negocio. Las afirmaciones de uso con personas aparecen como
 * Idea o Pendiente, nunca como Dato.
 * Ojo: los párrafos sin Claim no llevan etiqueta de origen (ver la regla en types.ts).
 */

import { getProject } from '@/content/projects';
import { CaseShell, Claim, Facts, Figure, FigureRow, Gap, Step, Sub } from '@/components/case';

// Proyecto de projects.ts. El ! dice a TypeScript que existe (se garantiza con el slug).
const project = getProject('menu-digital')!;

/** Página del caso. Body es el componente que carga la ruta /proyectos/menu-digital/. */
export default function Body() {
  return (
    <CaseShell
      project={project}
      lede="Una carta en el celular donde el cliente arma su pedido y lo manda por WhatsApp, ya escrito. Un solo código sirve a varios negocios; cada uno cambia sus datos, su menú y sus colores en un archivo. El Desván es el primero."
      summary={{
        problem: 'Un negocio chico no puede pagar una app propia para recibir pedidos.',
        role: 'Diseño y desarrollo',
        decision: 'Una carta en el celular que arma el pedido y lo manda ya escrito por WhatsApp. Un solo código sirve a varios negocios.',
        result: (
          <>
            <Claim kind="dato" as="div">Funciona con la carta real de El Desván.</Claim>
            <Claim kind="idea" as="div">Pedir desde la carta evita errores al tomar el pedido. No lo he medido en el local.</Claim>
          </>
        ),
      }}
      steps={[
        { id: 'problema', label: 'Problema' },
        { id: 'quien', label: 'A quién afecta' },
        { id: 'investigacion', label: 'Qué investigué' },
        { id: 'decisiones', label: 'Qué decidí y por qué' },
        { id: 'prueba', label: 'Cómo lo probé' },
        { id: 'cambio', label: 'Qué cambió' },
      ]}
    >
      {/* Facts: ficha del proyecto. Sus valores no llevan etiqueta de origen (ver la nota del encabezado). */}
      <Facts
        items={[
          { label: 'Hecho con', value: 'HTML, CSS y JavaScript sin frameworks' },
          { label: 'Estado', value: 'Prototipo funcional con un negocio' },
        ]}
      />

      {/* tres capturas del recorrido: elegir, agregar y mandar el pedido */}
      <FigureRow>
        <Figure
          src="/img/menu-carta.webp"
          alt="Carta de El Desván en el celular: sección Espresso con precios para caliente y frío"
          width={488}
          height={1055}
        />
        <Figure
          src="/img/menu-agregado.webp"
          alt="Al tocar un precio aparece el aviso Chai Latte frío agregado y la barra Tu pedido con 3 productos y 160 pesos"
          width={488}
          height={1055}
        />
        <Figure
          src="/img/menu-pedido.webp"
          alt="Ventana Tu pedido: tres bebidas con cantidades, para llevar o en mesa, nombre, nota y el botón Enviar pedido por WhatsApp"
          width={488}
          height={1055}
        />
      </FigureRow>
      <Claim kind="dato">El recorrido completo en un celular: elegir, ver que se agregó y mandar el pedido. El precio es el botón, así no hay un paso extra.</Claim>

      {/* Paso 01 */}
      <Step id="problema" n="01" kicker="Problema" title="Un negocio chico no puede pagar una app propia">
        <Claim kind="idea">Muchos negocios locales reciben pedidos por WhatsApp a mano: el cliente pregunta qué hay, el negocio manda una foto de la carta y luego hay que entender el pedido. Una app a la medida para cada uno sale cara.</Claim>
      </Step>

      {/* Paso 02 */}
      <Step id="quien" n="02" kicker="A quién afecta" title="Al cliente que pide y a quien toma el pedido">
        <Claim kind="idea">El cliente quiere ver la carta y pedir sin llamar. Quien atiende quiere recibir el pedido completo: qué, cuántos, con qué extras y si es para llevar, en mesa o a domicilio.</Claim>
      </Step>

      {/* Paso 03. El dato viene de la carta que Kim ya había diseñado; la falta de observación es un Gap. */}
      <Step id="investigacion" n="03" kicker="Qué investigué" title="La carta real de un negocio">
        <Claim kind="dato">Partí de la carta de El Desván, que ya había diseñado: bebidas en caliente y frío, tamaños y extras. Eso definió la estructura que tenía que aguantar cualquier otro negocio.</Claim>
        <Gap label="Pendiente">No he observado a nadie pedir con el prototipo ni a un negocio recibir pedidos. Es el siguiente paso.</Gap>
      </Step>

      {/* Paso 04. Cada Sub presenta una decisión y su razón. */}
      <Step id="decisiones" n="04" kicker="Qué decidí y por qué" title="Que dar de alta un negocio sea llenar un archivo">
        <Sub>Un archivo por negocio</Sub>
        <Claim kind="dato">Cada negocio tiene su carpeta con un archivo de datos: textos con su forma de hablar, colores de día y de noche, fuentes y menú. El código es el mismo para todos.</Claim>

        <Sub>El contraste se revisa al dar de alta</Sub>
        <Claim kind="dato">Las instrucciones para agregar un negocio piden revisar que el texto tenga al menos 4.5:1 de contraste con sus colores. Así un color de marca difícil no rompe la lectura, como pasó con el aqua de El Desván.</Claim>

        <Sub>WhatsApp con un enlace normal</Sub>
        <Claim kind="dato">El pedido se abre en WhatsApp ya escrito, con un enlace <code>wa.me</code>. No uso APIs no oficiales: no cuesta nada y no arriesga el número del negocio.</Claim>

        <Claim kind="dato">También tiene modo oscuro automático.</Claim>
        <Claim kind="idea">Está pensado para usarse con teclado y lector de pantalla; falta probarlo con un lector real.</Claim>
      </Step>

      {/* Paso 05. La prueba se limita a un negocio; la falta de personas es un Gap. */}
      <Step id="prueba" n="05" kicker="Cómo lo probé" title="Solo con el menú de El Desván">
        <Claim kind="dato">Funciona de punta a punta con un negocio: carta, carrito guardado en el navegador, modos de entrega y pedido por WhatsApp.</Claim>
        <Gap label="Pendiente">Falta probarlo con un segundo negocio y con personas pidiendo de verdad.</Gap>
      </Step>

      {/* Paso 06. Lista de lo que falta para uso real (no es un resultado: no lleva Dato). */}
      <Step id="cambio" n="06" kicker="Qué cambió" title="Lo que falta para que sirva a un negocio de verdad">
        <Sub>Lo que falta</Sub>
        <ul>
          <li>Un panel para que el negocio cambie precios sin tocar el archivo.</li>
          <li>Instalarlo como app, con un código QR por mesa y fotos.</li>
          <li>Pago con un enlace de Mercado Pago.</li>
        </ul>
        <Gap label="Pendiente">Capturas en celular: la carta, el carrito y el mensaje que llega a WhatsApp.</Gap>
      </Step>
    </CaseShell>
  );
}
