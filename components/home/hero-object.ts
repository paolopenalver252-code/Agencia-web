import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PointLight,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  SRGBColorSpace,
  LinearFilter,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";

/**
 * El objeto modular del hero: obsidiana, metal azul y tres piezas de cristal.
 * Todo es geometría y luz calculadas aquí (sin modelos, texturas ni HDRI que
 * descargar). La imagen fija del hero sale de esta misma escena:
 * `node scripts/render-hero-poster.mjs`.
 */

export type HeroState = {
  /** Segundos de reposo (flotación y giro). */
  time: number;
  /** Cursor, de -1 a 1. */
  x: number;
  y: number;
  /** Recorrido del scroll por el hero, de 0 a 1. */
  progress: number;
  /** 1 = piezas separadas, antes de encajar al abrirse la intro. */
  enter: number;
};

export type HeroObject = {
  resize(width: number, height: number, ratio: number): void;
  render(state: HeroState): void;
  /** Cristal sin refracción: mucho más ligero. */
  simplify(): void;
  prepare(): Promise<unknown>;
  dispose(): void;
};

const { clamp, lerp, smoothstep } = MathUtils;

/** Fondo del hero (`--color-stage`) y fondo de la sección siguiente. */
export const STAGE = "#f6f7fc";
const NEXT = "#ffffff";

/** Cámara: por debajo del objeto y a 45°, con poca perspectiva. */
const ELEVATION = -0.56;
const DISTANCE = 15;
const FOV = 22;

type Piece = {
  size: [number, number, number];
  radius: number;
  /** Eje de extrusión: las esquinas redondeadas quedan alrededor. */
  axis: "x" | "y" | "z";
  /** Posición en pantalla (x, y) y hacia la cámara (z), en unidades del objeto. */
  at: [number, number, number];
  /** Hacia dónde se separa, en los ejes del objeto. */
  away: [number, number, number];
  /** Giro al separarse. */
  spin: [number, number, number];
  material: "obsidian" | "metal" | "core" | "pane";
};

const PIECES: Piece[] = [
  { size: [2.62, 0.94, 1.58], radius: 0.12, axis: "y", at: [-0.26, 0.79, 0.25], away: [-0.35, 1.45, -0.1], spin: [0.12, -0.35, 0.1], material: "obsidian" },
  { size: [1.5, 0.98, 1.24], radius: 0.07, axis: "y", at: [-0.16, -0.3, -0.05], away: [0.1, -0.1, 0.1], spin: [0.25, 0.7, 0], material: "core" },
  { size: [1.3, 0.86, 0.9], radius: 0.07, axis: "y", at: [0.34, 0.2, -1.15], away: [0.2, 0.75, -1.2], spin: [-0.2, -0.5, 0.15], material: "core" },
  { size: [2.6, 0.98, 0.92], radius: 0.18, axis: "y", at: [0.27, -0.96, 0.5], away: [0.45, -1.4, 0.35], spin: [-0.1, 0.3, 0.08], material: "metal" },
  { size: [1.75, 0.9, 0.1], radius: 0.13, axis: "z", at: [1.1, 0.04, -0.75], away: [1.5, 0.25, -1.3], spin: [0, -0.45, 0.12], material: "pane" },
  { size: [0.1, 0.92, 1.45], radius: 0.13, axis: "x", at: [-1.2, -0.76, -0.35], away: [-1.7, -0.3, 0.9], spin: [0.12, 0.4, 0], material: "pane" },
];

/** De coordenadas de la captura a las del objeto. */
function place([sx, sy, t]: Piece["at"]) {
  const y = (sy - t * Math.sin(-ELEVATION)) / Math.cos(ELEVATION);
  return new Vector3((sx + t) * Math.SQRT1_2, y, (t - sx) * Math.SQRT1_2);
}

/** Degradado de cada cara: color de partida, de llegada y dirección (en el espacio de la pieza, de -1 a 1). */
type Wash = [string, string, [number, number, number]];
type Paint = { front: Wash; side: Wash; under: Wash; rest: string; /** Cantos y esquinas */ edge: string };

const PAINT: Record<Piece["material"], Paint> = {
  obsidian: {
    front: ["#060b15", "#66789a", [-0.9, -0.15, 0]],
    side: ["#08101d", "#40526f", [0, -0.5, -0.6]],
    under: ["#000102", "#040a14", [-1, 0, 0]],
    rest: "#141d2e",
    edge: "#5f7296",
  },
  metal: {
    front: ["#000e26", "#4a97e4", [-0.6, -0.85, 0]],
    side: ["#042247", "#010d20", [0, -0.6, -0.5]],
    under: ["#143c6b", "#4a90d6", [-0.95, 0, -0.1]],
    rest: "#0a3263",
    edge: "#5ea6ee",
  },
  core: {
    front: ["#ccd4e4", "#ffffff", [-0.1, 0.85, 0]],
    side: ["#75829f", "#d3dae8", [0, -0.35, -0.9]],
    under: ["#e9edf6", "#c9d2e4", [-1, 0, 0]],
    rest: "#dfe5f1",
    edge: "#ffffff",
  },
  pane: {
    front: ["#f4f6fc", "#b3bfd6", [-0.6, 0.6, 0]],
    side: ["#eef1f8", "#b9c4d9", [0, 0.6, 0.6]],
    under: ["#8595b6", "#a9b7d2", [-1, 0, 0]],
    rest: "#c6d0e2",
    edge: "#ffffff",
  },
};

/**
 * Bloque de esquinas redondeadas y cantos vivos: un rectángulo redondeado extruido a
 * lo largo de `axis`. Las normales se calculan a mano para que las caras queden planas
 * y las esquinas, lisas; el degradado de cada cara va en el color de los vértices.
 */
function block([sx, sy, sz]: Piece["size"], radius: number, axis: "x" | "y" | "z", paint: Paint) {
  const bevel = 0.022;
  const [w, h, d] = axis === "y" ? [sx, sz, sy] : axis === "x" ? [sz, sy, sx] : [sx, sy, sz];
  const a = w / 2 - bevel;
  const b = h / 2 - bevel;
  const R = radius - bevel;
  const shape = new Shape();
  shape.moveTo(-a + R, -b);
  shape.lineTo(a - R, -b).absarc(a - R, -b + R, R, -Math.PI / 2, 0, false);
  shape.lineTo(a, b - R).absarc(a - R, b - R, R, 0, Math.PI / 2, false);
  shape.lineTo(-a + R, b).absarc(-a + R, b - R, R, Math.PI / 2, Math.PI, false);
  shape.lineTo(-a, -b + R).absarc(-a + R, -b + R, R, Math.PI, Math.PI * 1.5, false);
  const depth = Math.max(0.001, d - bevel * 2);
  const g = new ExtrudeGeometry(shape, { depth, curveSegments: 10, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  g.translate(0, 0, -depth / 2);
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    const nz = Math.abs(n.getZ(i)) > 0.999 ? Math.sign(n.getZ(i)) : clamp((Math.abs(p.getZ(i)) - depth / 2) / bevel, 0, 1) * Math.sign(p.getZ(i));
    v.set(p.getX(i) - clamp(p.getX(i), -a + R, a - R), p.getY(i) - clamp(p.getY(i), -b + R, b - R), 0);
    v.normalize().multiplyScalar(Math.sqrt(Math.max(0, 1 - nz * nz)));
    n.setXYZ(i, v.x, v.y, nz);
  }
  if (axis === "y") g.rotateX(-Math.PI / 2);
  if (axis === "x") g.rotateY(Math.PI / 2);

  const colors: number[] = [];
  const start = new Color();
  const end = new Color();
  for (let i = 0; i < p.count; i++) {
    const [nx, ny, nz] = [n.getX(i), n.getY(i), n.getZ(i)];
    const wash = ny < -0.7 ? paint.under : ny > 0.7 || (nx < 0.1 && nz < 0.1) ? null : nz > nx ? paint.front : paint.side;
    if (wash) {
      const [from, to, dir] = wash;
      const t = clamp(0.5 + (((p.getX(i) * 2) / sx) * dir[0] + ((p.getY(i) * 2) / sy) * dir[1] + ((p.getZ(i) * 2) / sz) * dir[2]) / 2, 0, 1);
      start.set(from).lerp(end.set(to), Math.pow(t, 2));
    } else start.set(paint.rest);
    // Los cantos se aclaran hacia su centro, sin franja dura
    const bend = 1 - (Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz)) - Math.SQRT1_2) / (1 - Math.SQRT1_2);
    start.lerp(end.set(paint.edge), Math.pow(clamp(bend, 0, 1), 1.5));
    colors.push(start.r, start.g, start.b);
  }
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return g;
}

/** Estudio: bóveda clara y pareja, con ventanas de luz para los cantos. */
function studio() {
  const scene = new Scene();
  scene.add(
    new Mesh(
      new SphereGeometry(20, 32, 16),
      new ShaderMaterial({
        side: BackSide,
        vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader:
          "varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = mix(vec3(.8,.84,.92), vec3(1.05,1.08,1.14), smoothstep(-.2, .9, h)); gl_FragColor = vec4(c, 1.); }",
      }),
    ),
  );
  const box = new BoxGeometry(1, 1, 1);
  const lamp = (color: string, power: number, at: [number, number, number], size: [number, number, number]) => {
    const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...at);
    m.scale.set(...size);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  // Los cantos verticales recogen la luz estrecha del centro; los demás, las laterales
  lamp("#e3efff", 20, [9.4, 8, 9.4], [1.5, 8, 0.1]);
  lamp("#eef4ff", 9, [-9, -9.5, 8], [9, 1.6, 0.1]);
  lamp("#eef4ff", 9, [8, -9.5, -9], [9, 1.6, 0.1]);
  return scene;
}

/** Mancha de sombra bajo el objeto. */
function shadowTexture() {
  const n = 128;
  const data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const t = Math.min(1, Math.hypot((i % n) + 0.5 - n / 2, Math.floor(i / n) + 0.5 - n / 2) / (n / 2));
    data.set([52, 84, 150, 255 * 0.85 * Math.pow(1 - t, 2.4)], i * 4);
  }
  const texture = new DataTexture(data, n, n);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createHeroObject(canvas: HTMLCanvasElement | OffscreenCanvas, { rich }: { rich: boolean }): HeroObject {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  // Comprobar los sombreadores obliga a esperar a la gráfica en cada uno
  renderer.debug.checkShaderErrors = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.transmissionResolutionScale = 0.4;
  renderer.shadowMap.enabled = rich;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const from = new Color(STAGE);
  const to = new Color(NEXT);
  const background = from.clone();
  scene.background = background;

  const pmrem = new PMREMGenerator(renderer);
  const room = studio();
  const environment = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as Material).dispose();
    }
  });
  scene.environment = environment.texture;

  const camera = new PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.setFromSphericalCoords(DISTANCE, Math.PI / 2 - ELEVATION, Math.PI / 4);
  camera.lookAt(0, 0, 0);
  scene.add(camera);

  const key = new DirectionalLight("#ffffff", 0.6);
  key.position.set(-3, 7, 6);
  if (rich) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 7;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
  }
  scene.add(key);
  // Un foco cercano suelta un brillo suave en las caras del metal y del cristal
  const near = new PointLight("#d8e6ff", 0.9, 0, 2);
  near.position.set(-3.2, 1.4, 3.4);
  scene.add(near);

  const glass = (thickness: number, roughness: number, clear: number) =>
    new MeshPhysicalMaterial({
      vertexColors: true,
      roughness,
      metalness: 0,
      ior: 1.25,
      thickness,
      transmission: clear,
      attenuationColor: new Color("#dfe5f2"),
      attenuationDistance: 4,
      envMapIntensity: 1,
      side: DoubleSide,
      toneMapped: false,
    });
  const materials = {
    obsidian: new MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.32 }),
    metal: new MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 0.24 }),
    core: glass(0.6, 0.36, 0.7),
    pane: glass(0.2, 0.2, 0.8),
  };
  // En el borde de una pieza el color puede salirse de rango; el cristal lo ampliaría en un punto de otro color
  for (const m of [materials.obsidian, materials.metal])
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight = clamp(outgoingLight, 0.0, 6.0);\n#include <opaque_fragment>");
    };
  const simplify = () => {
    for (const m of [materials.core, materials.pane]) {
      if (!m.transmission) continue;
      m.transmission = 0;
      m.transparent = true;
      m.opacity = m === materials.core ? 0.62 : 0.5;
      m.depthWrite = false;
      m.needsUpdate = true;
    }
  };
  if (!rich) simplify();

  const object = new Group();
  scene.add(object);
  const pieces = PIECES.map((p, i) => {
    const mesh = new Mesh(block(p.size, p.radius, p.axis, PAINT[p.material]), materials[p.material]);
    const solid = p.material === "obsidian" || p.material === "metal";
    mesh.castShadow = solid;
    mesh.receiveShadow = solid;
    object.add(mesh);
    return { mesh, home: place(p.at), away: new Vector3(...p.away), spin: p.spin, phase: i * 1.7 };
  });

  const stain = shadowTexture();
  const shadow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: stain, transparent: true, depthWrite: false, toneMapped: false }));
  shadow.renderOrder = -1;
  camera.add(shadow);

  let width = 1;
  let height = 1;
  const visible = 2 * DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2));

  return {
    resize(w, h, ratio) {
      width = w;
      height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    },
    render({ time, x, y, progress, enter }) {
      const wide = width >= 1024;
      // Primero se abre delante del lector; después, se deshace al dejar el hero
      const open = smoothstep(progress, 0, 0.46);
      const leave = smoothstep(progress, 0.4, 1);
      const apart = open + leave * 1.5 + enter * 0.8;
      const calm = 1 - open * 0.5;

      // Encuadre: a la derecha del titular; al bajar, al centro y más cerca
      const unit = wide ? Math.min((width * 0.33) / 3.45, (height * 0.74) / 3.85) : Math.min((width * 0.82) / 3.45, (height * 0.52) / 3.85);
      const cx = lerp(wide ? 0.8 : 0.5, 0.5, smoothstep(progress, 0.13, 0.46));
      const cy = lerp(wide ? 0.525 : 0.63, 0.5, open);
      camera.aspect = width / height;
      camera.zoom = ((unit * visible) / height) * (1 + open * (wide ? 0.12 : -0.08) + leave * 0.75);
      camera.setViewOffset(width, height, (0.5 - cx) * width, (0.5 - cy) * height, width, height);

      object.rotation.set(
        Math.sin(time * 0.5) * 0.045 * calm + y * 0.07 + leave * 0.35,
        Math.sin(time * 0.36) * 0.15 * calm + x * 0.13 + open * 0.75 + leave * 0.7 - enter * 0.55,
        Math.sin(time * 0.42) * 0.02 * calm,
      );
      object.position.y = Math.sin(time * 0.8) * 0.055 * calm;
      for (const p of pieces) {
        p.mesh.position.copy(p.home).addScaledVector(p.away, apart);
        p.mesh.position.y += Math.sin(time * 0.7 + p.phase) * 0.022 * Math.min(1, time);
        const turn = apart * 0.8;
        p.mesh.rotation.set(p.spin[0] * turn, p.spin[1] * turn, p.spin[2] * turn);
      }

      background.lerpColors(from, to, smoothstep(progress, 0.2, 0.55));
      const strength = clamp(1 - open * 1.2, 0, 1) * (1 - enter * 0.6);
      shadow.visible = strength > 0.01;
      (shadow.material as MeshBasicMaterial).opacity = strength;
      shadow.position.set(-0.28, -1.98, -DISTANCE - 4);
      shadow.scale.set(4.2 + open * 2, 0.95, 1).multiplyScalar((DISTANCE + 4) / DISTANCE);
      shadow.position.x *= (DISTANCE + 4) / DISTANCE;
      shadow.position.y *= (DISTANCE + 4) / DISTANCE;
      renderer.render(scene, camera);
    },
    simplify,
    prepare: () => renderer.compileAsync(scene, camera),
    dispose() {
      for (const p of pieces) p.mesh.geometry.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      shadow.geometry.dispose();
      (shadow.material as Material).dispose();
      stain.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
