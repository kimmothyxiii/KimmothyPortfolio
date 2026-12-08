/**
 * gymstars.tsx · caso de estudio: Gymstars (producto propio, en desarrollo)
 *
 * Qué hace: contenido completo de la página del caso Gymstars: una app para ir al gym con amigos, con un
 * ranking que premia la constancia y no el peso. Está en desarrollo: la fase 1 de 7 está terminada.
 * Dónde se usa: src/content/proyectos/index.ts (slug 'gymstars'). Se muestra en /proyectos/gymstars/.
 * Cómo funciona:
 *   - Exporta por defecto Body, que devuelve CaseShell con los datos del caso.
 *   - summary, lede y steps se pasan como props. Aquí el índice (steps) va inline en el JSX.
 *   - Step: un paso numerado. Claim: afirmación con su etiqueta (kind: dato, idea o curso).
 *     Gap: algo pendiente o en curso (con título opcional). Note: nota final sin etiqueta.
 *   - Facts: la ficha de datos. Sus valores pueden llevar Claim dentro.
 * Ojo: el caso es de un producto en desarrollo. Cada resultado debe ser "Dato" (ya existe) o estar como
 * "En curso" o "Pendiente". No conviene escribir resultados de uso: todavía no hay usuarios.
 * Ojo: la nota final (Note) cita a openGym como base. El texto dice que no es una versión oficial.
 */

import { getProject } from '@/content/projects';
import { CaseShell, Claim, Facts, Figure, FigureRow, Gap, Note, Step, Sub } from '@/components/case';

// Proyecto de projects.ts. El ! dice a TypeScript que existe (se garantiza con el slug).
const project = getProject('gymstars')!;

/** Página del caso. Body es el componente que carga la ruta /proyectos/gymstars/. */
export default function Body() {
  return (
    <CaseShell
      project={project}
      lede="Una app para ir al gym con tus amigos. Registras entrenamientos, pesos y comidas, y la constancia de cada semana se vuelve puntos y ligas dentro de tu grupo. Es gratis, de código abierto y sin anuncios."
      summary={{
        problem: 'Las apps de gym registran lo que haces, pero no ayudan a volver la semana siguiente.',
        role: 'Producto, UX, identidad visual y desarrollo',
        decision: 'Producto, UX y código: un ranking entre amigos que premia la constancia contra tu propio plan, no cuánto levantas.',
        result: (
          <>
            <Claim kind="dato" as="div">La fase 1 de 7 funciona y se puede usar sin cuenta.</Claim>
            <Claim kind="curso" as="div">Entrevistas con usuarios.</Claim>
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
      {/* Facts: ficha del proyecto. El campo Estado lleva dos afirmaciones con etiqueta dentro de value. */}
      <Facts
        items={[
          { label: 'Desde', value: 'Noviembre de 2026' },
          { label: 'Base', value: 'Parte de openGym, un registro de gym abierto (AGPL-3.0)' },
          {
            label: 'Estado',
            value: (
              <>
                <Claim kind="dato" as="div">Fase 1 de 7 terminada.</Claim>
                <Claim kind="curso" as="div">Entrevistas en curso.</Claim>
              </>
            ),
          },
        ]}
      />

      {/* tres capturas de la app, en modo invitado. FigureRow las pone en fila. */}
      <FigureRow>
        <Figure
          src="/img/gym-entrada.webp"
          alt="Pantalla de entrada de Gymstars: iniciar sesión con passkey, crear perfil o continuar sin cuenta"
          width={488}
          height={1055}
        />
        <Figure
          src="/img/gym-inicio.webp"
          alt="Inicio de Gymstars: semana con el día de hoy, check-in en el gimnasio, cargar un plan inicial y peso corporal"
          width={488}
          height={1055}
        />
        <Figure
          src="/img/gym-serie.webp"
          alt="Registro de un entrenamiento: series con peso y repeticiones, la primera marcada y el descanso de 1:30 corriendo"
          width={488}
          height={1055}
        />
      </FigureRow>
      <Claim kind="dato">Capturas de la app en un celular, en modo invitado. Entrar sin cuenta fue una decisión: probarla no debe costar un registro.</Claim>

      {/* Paso 01. Idea: lo que creo y todavía no he confirmado. */}
      <Step id="problema" n="01" kicker="Problema" title="Las apps registran, pero no ayudan a volver">
        <Claim kind="idea">Creo que la gente deja de ir aunque tenga cada serie anotada, porque nada la empuja a volver la semana siguiente. Todavía no lo confirmo con nadie.</Claim>
      </Step>

      {/* Paso 02 */}
      <Step id="quien" n="02" kicker="A quién afecta" title="Grupos chicos de amigos con una meta sana">
        <Claim kind="idea">No es para atletas ni para desconocidos. Es para decenas de personas que se conocen y quieren ponerse en forma juntas.</Claim>
        <Claim kind="dato">Por eso no hay ranking global: solo grupos privados por invitación.</Claim>
      </Step>

      {/* Paso 03. Gap con label "En curso": la entrevista está en marcha. */}
      <Step id="investigacion" n="03" kicker="Qué investigué" title="Qué ya existía y qué no debía premiar">
        <ul>
          <Claim kind="dato" as="li">openGym ya resolvía bien el registro de entrenamientos. Decidí partir de ahí en lugar de rehacerlo, y separar con claridad qué es suyo y qué es mío.</Claim>
          <Claim kind="dato" as="li">Sus imágenes de ejercicios tienen una licencia solo para openGym, así que las cambié por imágenes de dominio público.</Claim>
          <Claim kind="dato" as="li">Escribí una lista de cosas que harían fallar a la app aunque funcionara: premiar bajar de peso rápido, comer por debajo de tu objetivo o entrenar sin descanso.</Claim>
        </ul>
        <Gap label="En curso" title="Entrevistas">
          Entrevistas de 15 minutos con 3 a 5 amigos que van al gym, sobre por qué dejan de ir. Si lo que digan contradice la idea del paso 01, la cambio.
        </Gap>
      </Step>

      {/* Paso 04. Decisiones de diseño, cada una con un Sub y su Claim. */}
      <Step id="decisiones" n="04" kicker="Qué decidí y por qué" title="El ranking mide constancia, no fuerza">
        <Sub>Cien puntos por semana, iguales para todos</Sub>
        <Claim kind="dato">60 por cumplir los entrenamientos que tú mismo planeaste, 30 por cumplir tus macros y 10 por pesarte una vez. Alguien que empieza puede ganarle a alguien que levanta el doble, porque compite contra su propio plan.</Claim>

        <Sub>Candados de salud</Sub>
        <Claim kind="dato">Comer muy por debajo de tu objetivo de calorías cuenta como día no cumplido. Los días de descanso no restan. Cada quien tiene dos semanas de pausa por temporada que no cuentan en contra.</Claim>

        <Sub>Solo se comparte el puntaje</Sub>
        <Claim kind="dato">El grupo ve puntos, liga y racha. Tu peso, tus comidas y tus cargas se quedan contigo.</Claim>

        <Sub>Tú eliges cuánta app ves</Sub>
        <Claim kind="dato">La primera vez, la app pregunta si quieres solo entrenar, entrenamiento y cuerpo, o todo (rachas, nutrición y ranked). Quien solo quiere registrar sus series no tiene que cargar con lo demás, y se cambia después en Ajustes.</Claim>
        <Claim kind="dato">Al registrar una serie, el peso se copia a las siguientes y arranca el descanso solo, para tocar la pantalla lo menos posible entre series.</Claim>
        <Figure
          src="/img/gym-modulos.webp"
          alt="Ventana de bienvenida: ¿Cuánta app quieres? con tres opciones: solo entrenar, entrenamiento y cuerpo, o todo"
          width={488}
          height={1055}
        />

        <Claim kind="dato">Las ligas van de “Ladrillo Mojado” a Diamante y las temporadas siguen las estaciones del año.</Claim>
      </Step>

      {/* Paso 05. Dato: pruebas automáticas de las reglas. Idea: las pruebas no miden motivación. */}
      <Step id="prueba" n="05" kicker="Cómo lo probé" title="Con pruebas de código; falta probarlo con personas">
        <Claim kind="dato">Las reglas de puntos, ligas y macros son funciones con pruebas automáticas, así que sé que el cálculo hace lo que dice el diseño.</Claim>
        <Claim kind="idea">Las pruebas no dicen si las reglas motivan. Para eso están las entrevistas y, después, un grupo usando la app unas semanas.</Claim>
      </Step>

      {/* Paso 06 */}
      <Step id="cambio" n="06" kicker="Qué cambió" title="Todavía nada para los usuarios">
        <Claim kind="dato">La fase 1 está terminada: la base de openGym con la marca Gymstars, imágenes libres y las reglas del ranking con sus pruebas.</Claim>
        <Claim kind="curso">La identidad visual, estilo cómic en rojo y negro, va en curso.</Claim>
        <Claim kind="dato">El ranking entre amigos aún no está disponible.</Claim>
        <Gap label="Pendiente">Capturas de lo que ya funciona y un flujo explicado paso a paso (registrar un entrenamiento).</Gap>
      </Step>
      {/* Note: nota final sin etiqueta de origen (ver parts.tsx) */}
      <Note>Gymstars parte de openGym, de Duarte Santos. No es una versión oficial.</Note>
    </CaseShell>
  );
}
