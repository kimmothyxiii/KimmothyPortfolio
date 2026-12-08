/**
 * xiii-scene · escena 3D del logo XIII (three.js)
 *
 * Qué hace: crea una escena de three.js dentro de un canvas: el logo XIII extruido (con grosor y bisel),
 * luces, reflejos de un cuarto de estudio, y un movimiento suave que sigue al puntero y flota.
 * Dónde se usa: HeroLogo.tsx lo carga con import() dinámico, solo cuando hace falta (ver HeroLogo.tsx).
 * Cómo funciona (para quien no ha usado three.js):
 *   - Escena (Scene): la lista de todo lo que existe en el 3D. Aquí: el logo, las luces y el entorno.
 *   - Cámara (PerspectiveCamera): el punto de vista. Con fov 28 se ve como un lente de teleobjetivo: menos distorsión.
 *   - Renderer (WebGLRenderer): dibuja la escena en el canvas usando WebGL (la GPU). Cada cuadro: render(scene, camera).
 *   - Geometría: forma (vértices y caras). ExtrudeGeometry toma un polígono 2D y lo estira en profundidad.
 *   - Material: cómo reacciona la superficie a la luz. Ver los comentarios de cada uno abajo.
 *   - Movimiento: en cada cuadro (requestAnimationFrame) se cambian posición y rotación, y se vuelve a dibujar.
 * Geometría: los mismos polígonos de public/img/xiii-claro.svg, extruidos y con bisel.
 * Movimiento (skill motion-principios, sensación premium):
 *   - entrada: giro de 1.4 s con outExpo
 *   - el logo sigue al puntero con ~150 ms de retraso (seguimiento suavizado, sin rebote)
 *   - flota en un ciclo lento (6 s) y la luz principal acompaña al puntero para que el brillo recorra el metal
 *   - se pausa fuera de pantalla o con la pestaña oculta. Con movimiento reducido no hay giro de entrada
 *     ni flotación, y el seguimiento del puntero es de 60 % de amplitud; la escena sigue redibujándose
 *     cada cuadro mientras corre.
 * Ojo: si la GPU pierde el contexto (webglcontextlost), la escena se pausa y HeroLogo vuelve al SVG plano.
 * Este archivo no escucha webglcontextrestored y no vuelve a avisar a HeroLogo: tras perder el contexto el logo se queda en el SVG plano.
 */
import {
  ACESFilmicToneMapping,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
// RoomEnvironment: un cuarto de estudio modelado en three.js, con paredes claras y luces en el techo.
// Se usa solo como fuente de reflejos (ver PMREMGenerator abajo).
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Un punto 2D: [x, y] en coordenadas del SVG. */
type P = [number, number];

// --- polígonos del SVG (viewBox -10 0 325 240, y hacia abajo) ---
// Coordenadas copiadas del SVG. El eje y del SVG crece hacia abajo; la escena 3D lo invierte (ver shape()).
// CLIP_X: el recorte (un cuadrilátero) que limita las barras de la X. Las barras se cortan con él (ver clip).
const CLIP_X: P[] = [[15, 30.3], [155, 20], [155, 209.7], [15, 220]];
// Las dos barras de la X, antes de recortarlas.
const X_BARS: P[][] = [
  [[15, 20], [48, 20], [155, 220], [122, 220]],
  [[122, 20], [155, 20], [48, 220], [15, 220]],
];
// Las tres I: cada una es un cuadrilátero de 28 px de ancho con el borde de arriba y de abajo inclinados (26.5 → 20 y 220 → 213.5). map crea las tres con su x inicial (171, 215, 259).
const I_BARS: P[][] = [171, 215, 259].map((x) => [[x, 26.5], [x + 28, 20], [x + 28, 213.5], [x, 220]]);
// El tajo violeta: una tira diagonal con muchos puntos (curva suave del SVG).
const SLASH: P[] = [
  [-8, 196], [9.7, 191], [29.1, 193.6], [47.1, 190.1], [65.6, 188.9], [83.6, 185.1], [102.5, 185.8], [120.4, 181.8],
  [138.1, 177], [156.2, 173.7], [173.7, 168.2], [191.4, 163.4], [208.6, 156.1], [227.6, 157.1], [244.2, 147.3],
  [262.7, 146.2], [278.8, 134.2], [295.7, 126.1], [313.5, 121.8], [294.9, 122.7], [276.3, 123.3], [258.3, 126.9],
  [238.8, 123.9], [222.2, 133.5], [204.3, 137.7], [186.1, 140.4], [167.8, 142.7], [149.7, 145.4], [132.5, 152.6],
  [114.6, 156.6], [96.8, 160.8], [79, 165.4], [62.4, 175], [43.9, 176.4], [27.5, 186.6], [8.8, 187.2],
];

// Sutherland–Hodgman: recorta un polígono con otro convexo.
// Recorre cada arista del recortador y descarta los vértices que quedan fuera. Donde una arista cruza
// la línea de recorte, calcula el punto de cruce. Resultado: el polígono recortado.
function clip(subject: P[], clipper: P[]): P[] {
  // área con la fórmula del zapato (shoelace): su signo dice si el recortador va en sentido horario o antihorario
  const area = clipper.reduce((s, [x1, y1], i) => {
    const [x2, y2] = clipper[(i + 1) % clipper.length];
    return s + (x1 * y2 - x2 * y1);
  }, 0);
  const sign = Math.sign(area);
  // inside: true si el punto p está del lado "de adentro" de la arista a-b (el signo corrige el sentido)
  const inside = (p: P, a: P, b: P) => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= 0;
  // cross: punto donde la arista p-q corta la recta a-b (intersección de dos rectas, por determinantes)
  const cross = (p: P, q: P, a: P, b: P): P => {
    const a1 = b[1] - a[1], b1 = a[0] - b[0], c1 = a1 * a[0] + b1 * a[1];
    const a2 = q[1] - p[1], b2 = p[0] - q[0], c2 = a2 * p[0] + b2 * p[1];
    const d = a1 * b2 - a2 * b1;
    return [(b2 * c1 - b1 * c2) / d, (a1 * c2 - a2 * c1) / d];
  };
  let out = subject;
  // una pasada por cada arista del recortador
  for (let i = 0; i < clipper.length; i++) {
    const a = clipper[i], b = clipper[(i + 1) % clipper.length];
    const input = out;
    out = [];
    for (let j = 0; j < input.length; j++) {
      // cur: vértice actual; prev: el anterior (el % envuelve al último)
      const cur = input[j], prev = input[(j + input.length - 1) % input.length];
      if (inside(cur, a, b)) {
        // si el anterior estaba fuera, la arista entra: se guarda el cruce primero
        if (!inside(prev, a, b)) out.push(cross(prev, cur, a, b));
        out.push(cur);
      } else if (inside(prev, a, b)) out.push(cross(prev, cur, a, b)); // la arista sale: se guarda el cruce
    }
  }
  return out;
}

// --- Escala y centro ---
// CX y CY: el centro del logo en coordenadas del SVG. UNIT: 100 px del SVG = 1 unidad en 3D.
const CX = 152.5, CY = 120, UNIT = 100;
/** Convierte puntos del SVG en un Shape de three.js: centra, escala y invierte el eje y. */
function shape(points: P[]): Shape {
  return new Shape(points.map(([x, y]) => new Vector2((x - CX) / UNIT, -(y - CY) / UNIT)));
}

// Curva de entrada outExpo: empieza rápido y frena largo. t va de 0 a 1 y el resultado también.
// 2^(-10t) baja de prisa al principio, así que el valor sube rápido y se asienta sin rebote al final.
const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Lo que devuelve createXiiiScene: un solo método para liberar todo. */
export type XiiiScene = { destroy: () => void };

/**
 * Crea la escena dentro de canvas y empieza a dibujarla.
 * @param canvas el <canvas> donde se dibuja
 * @param opts.reducedMotion true si la persona pidió menos movimiento
 * @param opts.onReady se llama cuando el primer cuadro está dibujado (HeroLogo oculta el SVG plano)
 * @param opts.onLost se llama si la GPU pierde el contexto WebGL (HeroLogo vuelve al SVG plano)
 * @returns objeto con destroy(), que libera la escena
 */
export function createXiiiScene(
  canvas: HTMLCanvasElement,
  opts: { reducedMotion: boolean; onReady: () => void; onLost: () => void },
): XiiiScene {
  // --- Renderer ---
  // antialias: suaviza los bordes. alpha: fondo transparente, se ve la página detrás.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  // pixel ratio: pantallas de alta densidad dibujan más píxeles. Se limita a 1.5 para no gastar GPU de más.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  // SRGBColorSpace: los colores se interpretan y muestran en el espacio sRGB de las pantallas.
  renderer.outputColorSpace = SRGBColorSpace;
  // ACES: curva de tono (tone mapping). Comprime las luces muy brillantes para que no se queden en blanco plano.
  // Efecto secundario: los violetas tienden a rosa (por eso el color del tajo se ajusta más abajo).
  renderer.toneMapping = ACESFilmicToneMapping;
  // exposición: brillo general de la escena antes de la curva de tono
  renderer.toneMappingExposure = 1.32;

  // --- Entorno (reflejos) ---
  const scene = new Scene();
  // PMREMGenerator: convierte el cuarto en un mapa de reflejos "prefiltrado" para materiales brillantes.
  // 0.04 es el desenfoque (sigma) que se aplica al cuarto antes de prefiltrarlo: suaviza los reflejos.
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  room.dispose(); // el cuarto ya no hace falta: solo se usó para generar el mapa
  // environment: los materiales PBR (metal, pulido) reflejan este mapa en vez de ser negros
  scene.environment = envTex;

  // --- Cámara ---
  // fov 28 grados (campo de visión vertical), aspect se ajusta en resize(), near y far: rango de distancias que se dibuja
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);

  // --- Materiales ---
  // MeshPhysicalMaterial: material PBR con capas extra. metalness 1: superficie de metal.
  // roughness: 0 = espejo, 1 = mate. clearcoat: una capa de barniz encima (brillo extra).
  // envMapIntensity: cuánto refleja el entorno.
  // metal oscuro pulido: refleja el estudio en blanco y gris, como en las referencias
  const metal = new MeshPhysicalMaterial({
    color: 0x5c5c68,
    metalness: 1,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.18,
    envMapIntensity: 2.1,
  });
  // la cara frontal es satinada y más clara: se lee la letra; los cantos quedan de cromo oscuro
  const face = new MeshPhysicalMaterial({
    color: 0x9494a2,
    metalness: 0.95,
    roughness: 0.32,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.9,
  });
  // el tajo es el único color: violeta de marca que emite un poco de luz propia
  // MeshStandardMaterial: material PBR sin barniz. emissive: color que emite luz propia (no depende de las luces).
  const slashMat = new MeshStandardMaterial({
    // ACES corre los violetas hacia el rosa: se compensa con un tono algo más azul para que se vea #7c3aed
    color: 0x6a3cf0,
    emissive: 0x5527d8,
    emissiveIntensity: 0.4,
    metalness: 0.3,
    roughness: 0.42,
    envMapIntensity: 1.2,
  });

  // --- Geometría del logo ---
  // DEPTH: grosor de las letras en unidades 3D. bevel: el redondeo de las aristas (bisel).
  // bevelThickness y bevelSize: cuánto sobresale el bisel. bevelSegments: cuántas facetas tiene el redondeo.
  const DEPTH = 0.34;
  const bevel = { bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 4, curveSegments: 1 };
  // logo: grupo que agrupa las piezas, para moverlas juntas
  const logo = new Group();
  // geometries: se guardan para liberarlas en destroy()
  const geometries: ExtrudeGeometry[] = [];
  type Mat = MeshPhysicalMaterial | MeshStandardMaterial;
  // addPiece: crea una pieza extruida y la agrega al grupo.
  // ExtrudeGeometry: grupo 0 = caras (frente y fondo), grupo 1 = cantos y bisel.
  // Por eso mats tiene dos materiales: [caras, cantos].
  const addPiece = (pts: P[], mats: [Mat, Mat], depth: number, z: number) => {
    const g = new ExtrudeGeometry(shape(pts), { depth, ...bevel });
    // translate: centra la pieza en z para que el grosor quede repartido a los dos lados del plano
    g.translate(0, 0, -depth / 2 + z);
    geometries.push(g);
    const mesh = new Mesh(g, mats);
    logo.add(mesh);
    return mesh;
  };
  // las dos barras de la X se cruzan: la segunda va 4 milésimas delante para que no parpadeen las caras
  // (z-fighting: dos caras a la misma profundidad se pelean por cuál se ve)
  X_BARS.forEach((bar, i) => addPiece(clip(bar, CLIP_X), [face, metal], DEPTH, i * 0.004));
  I_BARS.forEach((bar) => addPiece(bar, [face, metal], DEPTH, 0));
  // el tajo va más adelante y se desplaza más que las letras: es la capa cercana de la parallax
  // (parallax: objetos cercanos se mueven más que los lejanos, y eso da sensación de profundidad)
  const slash = addPiece(SLASH, [slashMat, slashMat], 0.08, DEPTH / 2 + 0.16);

  // rig: grupo que recibe la flotación y la rotación de entrada. El logo va dentro.
  const rig = new Group();
  rig.add(logo);
  scene.add(rig);

  // --- Luces ---
  // Cada luz tiene color, intensidad, distancia y decay. decay 2: la luz pierde fuerza con el cuadrado
  // de la distancia, como en el mundo real.
  // luz cercana al frente: deja un brillo suave que se desliza por las caras al mover el puntero
  const key = new PointLight(0xffffff, 24, 18, 2);
  key.position.set(2, 2, 3.6);
  scene.add(key);
  // DirectionalLight: luz de sol, con rayos paralelos. Su posición solo marca la dirección de la luz.
  // luz cenital suave: separa el canto superior de las letras del fondo negro
  const top = new DirectionalLight(0xffffff, 1.6);
  top.position.set(-1, 5, 2.5);
  scene.add(top);
  // contraluz: luz detrás del logo. Dibuja el borde de los biseles.
  const rim = new PointLight(0xc4b5fd, 34, 14, 2); // contraluz lila: dibuja el borde del bisel
  rim.position.set(-3.2, 1.6, -2.4);
  scene.add(rim);
  const rim2 = new PointLight(0xffffff, 22, 14, 2); // contraluz blanco del otro lado: filo de luz en las I
  rim2.position.set(3.4, 2.2, -2.2);
  scene.add(rim2);
  // luz violeta desde abajo: imita el rebote del color del tajo sobre las letras
  const under = new PointLight(0x7c3aed, 10, 10, 2); // rebote violeta del tajo hacia las letras
  under.position.set(0.6, -1.4, 1.6);
  scene.add(under);

  // --- tamaño ---
  // LOGO_W y LOGO_H: tamaño del logo en unidades 3D, para calcular la distancia de la cámara
  const LOGO_W = 3.25, LOGO_H = 2.0;
  /**
   * Ajusta el canvas y la cámara al tamaño actual de la pantalla.
   * Calcula a qué distancia debe estar la cámara para que el logo quepa.
   */
  const resize = () => {
    // clientWidth/clientHeight: tamaño visible en CSS. || 1 evita dividir entre cero si todavía no hay tamaño.
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    // false: no cambia el estilo CSS del canvas, solo el tamaño de dibujo
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // t: alto visible a distancia 1 con este fov (trigonometría: 2 * tan(fov/2))
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360);
    // el logo ocupa ~78 % del ancho o ~70 % del alto, lo que llegue primero
    const d = Math.max(LOGO_W / 0.78 / (t * camera.aspect), LOGO_H / 0.7 / t);
    camera.position.set(0, 0, d);
    // hay que avisar a la cámara que cambió su proyección
    camera.updateProjectionMatrix();
  };
  resize();
  // ResizeObserver: avisa cuando el canvas cambia de tamaño. Si la escena está pausada, dibuja un cuadro
  // para que el cambio se vea de inmediato.
  const ro = new ResizeObserver(() => { resize(); if (!running) render(); });
  ro.observe(canvas);

  // --- puntero ---
  // fine: solo con mouse o trackpad. En celular el puntero no sirve para seguir.
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // target: hacia dónde mira el logo, de -1 a 1. cur: la posición actual, que se acerca a target con suavizado.
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let hasPointer = false; // true cuando el puntero ya se movió; si no, se usa el recorrido automático
  // clientX / innerWidth: de 0 a 1; * 2 - 1: de -1 a 1
  const onPointer = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
    hasPointer = true;
  };
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

  // BASE_Y y BASE_X: ángulos de reposo. Giran el logo para ver el grosor (vista de tres cuartos).
  const BASE_Y = -0.32, BASE_X = 0.1; // vista de tres cuartos: se ve el grosor
  // start: momento en que se creó la escena. Sirve para medir la entrada y la flotación.
  const start = performance.now();
  let last = start; // último cuadro, para calcular dt (segundos desde el cuadro anterior)
  let frame = 0; // id del requestAnimationFrame pendiente
  let running = false; // true mientras el bucle de animación corre
  let visible = true; // true si el canvas está en pantalla (lo dice IntersectionObserver)
  let readySent = false; // onReady se llama una sola vez

  /**
   * Calcula la pose del logo para el momento `now` (en milisegundos).
   * Solo cambia valores (posición, rotación, escala). No dibuja: eso lo hace render().
   */
  const pose = (now: number) => {
    // t: segundos desde el inicio de la escena
    const t = (now - start) / 1000;
    // dt: segundos desde el último cuadro. Se limita a 0.05 s para que una pausa larga (pestaña oculta)
    // no dé un salto brusco al volver.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const calm = opts.reducedMotion;
    // en táctil no hay puntero: un recorrido lento hace las veces de mirada (no con movimiento reducido)
    // sin puntero, el logo "mira" a un lado y a otro despacio (sin movimiento reducido)
    if (!hasPointer && !calm) {
      target.x = Math.sin(t * 0.35) * 0.45;
      target.y = Math.sin(t * 0.27) * 0.3;
    }
    // suavizado con tiempo real: k = 1 - e^(-dt * 6.5). Es un lerp cuyo factor depende de dt (segundos
    // desde el cuadro anterior), así que se mueve igual a 60 fps que a 120 fps. HeroLogo usa un factor fijo por cuadro.
    // Constante de tiempo 1 / 6.5 s, unos 150 ms de retraso.
    const k = 1 - Math.exp(-dt * 6.5); // ~150 ms de retraso
    cur.x += (target.x - cur.x) * k;
    cur.y += (target.y - cur.y) * k;

    // e: progreso de la entrada, de 0 a 1 en 1.4 s. Con movimiento reducido ya está completa (1).
    const e = calm ? 1 : outExpo(Math.min(t / 1.4, 1));
    // breathe: oscilación de -1 a 1 con un ciclo de 6 s (sin = seno)
    const breathe = calm ? 0 : Math.sin((t * Math.PI * 2) / 6);
    // amp: amplitud del movimiento. Con movimiento reducido es 60 % del normal.
    const amp = calm ? 0.6 : 1;
    // rotation.y: giro horizontal. Base + seguimiento del puntero + (1 - e) * -1.1: al empezar, el logo está girado
    // 1.1 rad (unos 63 grados) y gira hasta quedar en la base al terminar la entrada.
    rig.rotation.y = BASE_Y + cur.x * 0.3 * amp + (1 - e) * -1.1;
    rig.rotation.x = BASE_X + cur.y * 0.16 * amp;
    // rotation.z: balanceo muy leve (0.015 rad, casi 1 grado) en ciclo de 9 s
    rig.rotation.z = calm ? 0 : Math.sin((t * Math.PI * 2) / 9) * 0.015;
    // posición: se mueve poco con el puntero; breathe sube y baja el logo 0.05 unidades
    rig.position.x = cur.x * 0.1 * amp;
    rig.position.y = breathe * 0.05 - cur.y * 0.05 * amp;
    // escala: empieza a 86 % y llega a 100 % al terminar la entrada
    rig.scale.setScalar(0.86 + 0.14 * e);
    // el tajo se mueve más que las letras (parallax: capa cercana)
    slash.position.x = cur.x * 0.07 * amp;
    slash.position.y = -cur.y * 0.04 * amp;
    // la luz principal acompaña al puntero: el reflejo recorre el metal
    key.position.x = 1.6 + cur.x * 2.8;
    key.position.y = 1.8 - cur.y * 2;
  };

  /** Dibuja un cuadro con la pose actual. */
  const render = () => renderer.render(scene, camera);
  /**
   * Bucle de animación: calcula la pose, dibuja y pide el siguiente cuadro.
   * requestAnimationFrame: el navegador llama a la función antes de cada cuadro de pantalla (unas 60 veces por segundo).
   */
  const loop = (now: number) => {
    pose(now);
    render();
    // primer cuadro listo: se avisa a HeroLogo para ocultar el SVG plano
    if (!readySent) { readySent = true; opts.onReady(); }
    // si running se apagó (pausa, destroy), no se pide otro cuadro
    frame = running ? requestAnimationFrame(loop) : 0;
  };
  /** Arranca el bucle, solo si está en pantalla, la pestaña está visible y no corre ya. */
  const play = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  /** Detiene el bucle y cancela el cuadro pendiente. */
  const pause = () => { running = false; cancelAnimationFrame(frame); frame = 0; };

  // IntersectionObserver: si el canvas sale de la pantalla, se pausa para no gastar batería ni GPU.
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play(); else pause();
  });
  io.observe(canvas);
  // visibilitychange: el evento que avisa cuando cambia la pestaña visible u oculta
  const onVis = () => (document.hidden ? pause() : play());
  // si el navegador recupera la GPU, se vuelve al logo plano en vez de dejar un lienzo en negro
  // preventDefault: permite que el navegador intente restaurar el contexto (ver cabecera)
  const onLost = (e: Event) => { e.preventDefault(); pause(); opts.onLost(); };
  canvas.addEventListener('webglcontextlost', onLost);
  document.addEventListener('visibilitychange', onVis);

  // arranca la animación; también corre la entrada de 1.4 s
  play();

  return {
    /**
     * Libera todo lo que creó esta función. Un logo 3D no se borra solo: hay que liberar la memoria de la GPU
     * a mano. Geometrías y materiales se liberan con dispose(); el contexto WebGL, con forceContextLoss().
     */
    destroy() {
      pause();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointer);
      geometries.forEach((g) => g.dispose());
      metal.dispose();
      face.dispose();
      slashMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      canvas.removeEventListener('webglcontextlost', onLost);
      renderer.dispose();
      // forceContextLoss: libera el contexto WebGL ya. Los navegadores tienen un límite de contextos abiertos.
      renderer.forceContextLoss();
    },
  };
}
