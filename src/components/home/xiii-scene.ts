/*
 * Escena 3D del logo XIII (three.js). Se carga aparte, después de pintar el texto del hero.
 * Geometría: los mismos polígonos de public/img/xiii-claro.svg, extruidos y con bisel.
 * Movimiento (skill motion-principios, sensación premium):
 *   - entrada: giro de 1.4 s con outExpo
 *   - el logo sigue al puntero con ~150 ms de retraso (seguimiento suavizado, sin rebote)
 *   - flota en un ciclo lento (6 s) y la luz principal acompaña al puntero para que el brillo recorra el metal
 *   - se detiene fuera de pantalla o con la pestaña oculta; con movimiento reducido es un solo cuadro quieto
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
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type P = [number, number];

// --- polígonos del SVG (viewBox -10 0 325 240, y hacia abajo) ---
const CLIP_X: P[] = [[15, 30.3], [155, 20], [155, 209.7], [15, 220]];
const X_BARS: P[][] = [
  [[15, 20], [48, 20], [155, 220], [122, 220]],
  [[122, 20], [155, 20], [48, 220], [15, 220]],
];
const I_BARS: P[][] = [171, 215, 259].map((x) => [[x, 26.5], [x + 28, 20], [x + 28, 213.5], [x, 220]]);
const SLASH: P[] = [
  [-8, 196], [9.7, 191], [29.1, 193.6], [47.1, 190.1], [65.6, 188.9], [83.6, 185.1], [102.5, 185.8], [120.4, 181.8],
  [138.1, 177], [156.2, 173.7], [173.7, 168.2], [191.4, 163.4], [208.6, 156.1], [227.6, 157.1], [244.2, 147.3],
  [262.7, 146.2], [278.8, 134.2], [295.7, 126.1], [313.5, 121.8], [294.9, 122.7], [276.3, 123.3], [258.3, 126.9],
  [238.8, 123.9], [222.2, 133.5], [204.3, 137.7], [186.1, 140.4], [167.8, 142.7], [149.7, 145.4], [132.5, 152.6],
  [114.6, 156.6], [96.8, 160.8], [79, 165.4], [62.4, 175], [43.9, 176.4], [27.5, 186.6], [8.8, 187.2],
];

// Sutherland–Hodgman: recorta un polígono con otro convexo
function clip(subject: P[], clipper: P[]): P[] {
  const area = clipper.reduce((s, [x1, y1], i) => {
    const [x2, y2] = clipper[(i + 1) % clipper.length];
    return s + (x1 * y2 - x2 * y1);
  }, 0);
  const sign = Math.sign(area);
  const inside = (p: P, a: P, b: P) => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= 0;
  const cross = (p: P, q: P, a: P, b: P): P => {
    const a1 = b[1] - a[1], b1 = a[0] - b[0], c1 = a1 * a[0] + b1 * a[1];
    const a2 = q[1] - p[1], b2 = p[0] - q[0], c2 = a2 * p[0] + b2 * p[1];
    const d = a1 * b2 - a2 * b1;
    return [(b2 * c1 - b1 * c2) / d, (a1 * c2 - a2 * c1) / d];
  };
  let out = subject;
  for (let i = 0; i < clipper.length; i++) {
    const a = clipper[i], b = clipper[(i + 1) % clipper.length];
    const input = out;
    out = [];
    for (let j = 0; j < input.length; j++) {
      const cur = input[j], prev = input[(j + input.length - 1) % input.length];
      if (inside(cur, a, b)) {
        if (!inside(prev, a, b)) out.push(cross(prev, cur, a, b));
        out.push(cur);
      } else if (inside(prev, a, b)) out.push(cross(prev, cur, a, b));
    }
  }
  return out;
}

const CX = 152.5, CY = 120, UNIT = 100; // centro del logo y escala: 1 unidad = 100 px del SVG
function shape(points: P[]): Shape {
  return new Shape(points.map(([x, y]) => new Vector2((x - CX) / UNIT, -(y - CY) / UNIT)));
}

const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export type XiiiScene = { destroy: () => void };

export function createXiiiScene(
  canvas: HTMLCanvasElement,
  opts: { reducedMotion: boolean; onReady: () => void; onLost: () => void },
): XiiiScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = envTex;

  const camera = new PerspectiveCamera(28, 1, 0.1, 100);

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
  const slashMat = new MeshStandardMaterial({
    // ACES corre los violetas hacia el rosa: se compensa con un tono algo más azul para que se vea #7c3aed
    color: 0x6a3cf0,
    emissive: 0x5527d8,
    emissiveIntensity: 0.4,
    metalness: 0.3,
    roughness: 0.42,
    envMapIntensity: 1.2,
  });

  const DEPTH = 0.34;
  const bevel = { bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 4, curveSegments: 1 };
  const logo = new Group();
  const geometries: ExtrudeGeometry[] = [];
  type Mat = MeshPhysicalMaterial | MeshStandardMaterial;
  // ExtrudeGeometry: grupo 0 = caras (frente y fondo), grupo 1 = cantos y bisel
  const addPiece = (pts: P[], mats: [Mat, Mat], depth: number, z: number) => {
    const g = new ExtrudeGeometry(shape(pts), { depth, ...bevel });
    g.translate(0, 0, -depth / 2 + z);
    geometries.push(g);
    const mesh = new Mesh(g, mats);
    logo.add(mesh);
    return mesh;
  };
  // las dos barras de la X se cruzan: la segunda va 4 milésimas delante para que no parpadeen las caras
  X_BARS.forEach((bar, i) => addPiece(clip(bar, CLIP_X), [face, metal], DEPTH, i * 0.004));
  I_BARS.forEach((bar) => addPiece(bar, [face, metal], DEPTH, 0));
  // el tajo va más adelante y se desplaza más que las letras: es la capa cercana de la parallax
  const slash = addPiece(SLASH, [slashMat, slashMat], 0.08, DEPTH / 2 + 0.16);

  const rig = new Group(); // flotación y entrada
  rig.add(logo);
  scene.add(rig);

  // luz cercana al frente: deja un brillo suave que se desliza por las caras al mover el puntero
  const key = new PointLight(0xffffff, 24, 18, 2);
  key.position.set(2, 2, 3.6);
  scene.add(key);
  // luz cenital suave: separa el canto superior de las letras del fondo negro
  const top = new DirectionalLight(0xffffff, 1.6);
  top.position.set(-1, 5, 2.5);
  scene.add(top);
  const rim = new PointLight(0xc4b5fd, 34, 14, 2); // contraluz lila: dibuja el borde del bisel
  rim.position.set(-3.2, 1.6, -2.4);
  scene.add(rim);
  const rim2 = new PointLight(0xffffff, 22, 14, 2); // contraluz blanco del otro lado: filo de luz en las I
  rim2.position.set(3.4, 2.2, -2.2);
  scene.add(rim2);
  const under = new PointLight(0x7c3aed, 10, 10, 2); // rebote violeta del tajo hacia las letras
  under.position.set(0.6, -1.4, 1.6);
  scene.add(under);

  // --- tamaño ---
  const LOGO_W = 3.25, LOGO_H = 2.0;
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360);
    // el logo ocupa ~78 % del ancho o ~70 % del alto, lo que llegue primero
    const d = Math.max(LOGO_W / 0.78 / (t * camera.aspect), LOGO_H / 0.7 / t);
    camera.position.set(0, 0, d);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(() => { resize(); if (!running) render(); });
  ro.observe(canvas);

  // --- puntero ---
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let hasPointer = false;
  const onPointer = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
    hasPointer = true;
  };
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

  const BASE_Y = -0.32, BASE_X = 0.1; // vista de tres cuartos: se ve el grosor
  const start = performance.now();
  let last = start;
  let frame = 0;
  let running = false;
  let visible = true;
  let readySent = false;

  const pose = (now: number) => {
    const t = (now - start) / 1000;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const calm = opts.reducedMotion;
    // en táctil no hay puntero: un recorrido lento hace las veces de mirada (no con movimiento reducido)
    if (!hasPointer && !calm) {
      target.x = Math.sin(t * 0.35) * 0.45;
      target.y = Math.sin(t * 0.27) * 0.3;
    }
    const k = 1 - Math.exp(-dt * 6.5); // ~150 ms de retraso
    cur.x += (target.x - cur.x) * k;
    cur.y += (target.y - cur.y) * k;

    const e = calm ? 1 : outExpo(Math.min(t / 1.4, 1));
    const breathe = calm ? 0 : Math.sin((t * Math.PI * 2) / 6);
    const amp = calm ? 0.6 : 1;
    rig.rotation.y = BASE_Y + cur.x * 0.3 * amp + (1 - e) * -1.1;
    rig.rotation.x = BASE_X + cur.y * 0.16 * amp;
    rig.rotation.z = calm ? 0 : Math.sin((t * Math.PI * 2) / 9) * 0.015;
    rig.position.x = cur.x * 0.1 * amp;
    rig.position.y = breathe * 0.05 - cur.y * 0.05 * amp;
    rig.scale.setScalar(0.86 + 0.14 * e);
    slash.position.x = cur.x * 0.07 * amp;
    slash.position.y = -cur.y * 0.04 * amp;
    // la luz principal acompaña al puntero: el reflejo recorre el metal
    key.position.x = 1.6 + cur.x * 2.8;
    key.position.y = 1.8 - cur.y * 2;
  };

  const render = () => renderer.render(scene, camera);
  const loop = (now: number) => {
    pose(now);
    render();
    if (!readySent) { readySent = true; opts.onReady(); }
    frame = running ? requestAnimationFrame(loop) : 0;
  };
  const play = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const pause = () => { running = false; cancelAnimationFrame(frame); frame = 0; };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play(); else pause();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? pause() : play());
  // si el navegador recupera la GPU, se vuelve al logo plano en vez de dejar un lienzo en negro
  const onLost = (e: Event) => { e.preventDefault(); pause(); opts.onLost(); };
  canvas.addEventListener('webglcontextlost', onLost);
  document.addEventListener('visibilitychange', onVis);

  play();

  return {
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
      renderer.forceContextLoss();
    },
  };
}
