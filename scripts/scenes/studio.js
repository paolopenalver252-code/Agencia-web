/**
 * Estudio de render de Potenaris (solo desarrollo; lo usa scripts/render-scenes.mjs).
 * Rasteriza cada escena muchas veces moviendo las luces dentro de su ventana de
 * luz y promedia: sombras suaves, oclusión y brillos de luz de área, sin trazado
 * de rayos. Todo es geometría hecha aquí; las pantallas son capturas nuestras.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DEG = Math.PI / 180;
// Secuencia de Halton: muestras bien repartidas y repetibles
const halton = (i, b) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };

let renderer;
function getRenderer(w, h) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    document.body.appendChild(renderer.domElement);
  }
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  return renderer;
}

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = (frag, uniforms, blending = THREE.NoBlending) => {
  const m = new THREE.ShaderMaterial({ vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 v;" + frag, uniforms, blending, transparent: true, depthTest: false, depthWrite: false });
  if (blending === THREE.CustomBlending) { m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneFactor; }
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); s.frustumCulled = false; return { s, m };
};

/** Media de `n` pasadas de la escena en un búfer flotante. Un píxel no válido (NaN) toma el valor del vecino: si no, deja una mota negra. */
function accumulate(w, h, n, scene, camera, lights, clear) {
  const r = getRenderer(w, h);
  const opt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
  const one = new THREE.WebGLRenderTarget(w, h, { ...opt, samples: 4 });
  const sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType });
  const add = quad("uniform sampler2D t;uniform float k;bool ok(vec4 c){return c.r>=0.&&c.r<1e4&&c.g>=0.&&c.g<1e4&&c.b>=0.&&c.b<1e4;}void main(){vec4 c=texture2D(t,v);vec2 e=3./vec2(textureSize(t,0));if(!ok(c))c=texture2D(t,v+vec2(e.x,0.));if(!ok(c))c=texture2D(t,v-vec2(0.,e.y));if(!ok(c))c=vec4(0.,0.,0.,1.);gl_FragColor=min(c,vec4(24.))*k;}", { t: { value: one.texture }, k: { value: 1 / n } }, THREE.CustomBlending);
  r.setRenderTarget(sum); r.setClearColor(0, 0); r.clear();
  r.autoClear = false;
  for (let i = 1; i <= n; i++) {
    lights(i);
    camera.setViewOffset(w, h, halton(i, 2) - 0.5, halton(i, 3) - 0.5, w, h);
    r.setRenderTarget(one); r.setClearColor(clear ?? 0, clear === undefined ? 0 : 1); r.clear(); r.render(scene, camera);
    r.setRenderTarget(sum); r.render(add.s, quadCam);
  }
  camera.clearViewOffset(); r.setRenderTarget(null); one.dispose();
  return sum;
}

/** Luces: una principal grande, una de contra y el cielo (oclusión), que cambian en cada pasada. */
function rig(scene, { key, rim, sky, size = 220, far = 1400 }) {
  const mk = () => { const l = new THREE.DirectionalLight(0xffffff, 0); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = far; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.5; scene.add(l, l.target); return l; };
  // La principal es puntual (no direccional): el brillo varía a lo largo de cada cara
  const spot = (o) => { const l = new THREE.SpotLight(o.color ?? 0xffffff, 1, 0, 60 * DEG, 1, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = 40; l.shadow.camera.far = far; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.5; scene.add(l, l.target); if (o.at) l.target.position.set(...o.at); return l; };
  const K = [spot(key), spot(key)], R = spot(rim), A = mk();
  const place = (l, o, i, k) => { const u = halton(i, 2) - 0.5, v = halton(i, 3) - 0.5; const p = new THREE.Vector3(...o.pos), t = l.target.position; const f = t.clone().sub(p).normalize(); const x = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), y = new THREE.Vector3().crossVectors(x, f); l.position.copy(p).addScaledVector(x, u * o.w).addScaledVector(y, v * o.h); l.intensity = o.power * k; };
  return (i) => {
    place(K[0], key, i * 2, 0.5); place(K[1], key, i * 2 + 1, 0.5); place(R, rim, i, 1);
    const a = halton(i, 5) * 2 * Math.PI, z = Math.sqrt(halton(i, 7)); const rr = Math.sqrt(1 - z * z);
    // Semiesfera orientada hacia arriba y hacia la cámara
    A.position.set(Math.cos(a) * rr, 0.55 * z + Math.sin(a) * rr * 0.8 + 0.25, z * 0.9 + 0.1).normalize().multiplyScalar(500); A.intensity = sky;
  };
}

/** Reflejos: sala oscura con ventanas de luz de bordes limpios. */
function envMap(boxes, base) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(...base), side: THREE.BackSide })));
  for (const [w, h, x, y, z, p] of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(p, p, p * 1.03), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const g = new THREE.PMREMGenerator(renderer); const e = g.fromScene(s, 0.008).texture; g.dispose(); return e;
}

const FILM = `vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}`;

export async function renderSet(o) {
  const { w, h, samples, build, images } = o; getRenderer(w, h);
  const tex = {}; for (const [k, u] of Object.entries(images)) { const t = await new THREE.TextureLoader().loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; tex[k] = t; }
  const scene = new THREE.Scene(); const S = SETS[build](scene, tex, o);
  scene.environment = envMap([[34, 10, -6, 30, 14, 6], [5, 40, -34, 4, 10, 7], [3, 34, 34, 6, 2, 4]], S.env ?? [0.3, 0.3, 0.3]); scene.environmentIntensity = S.envPower ?? 0.35;
  const cam = new THREE.PerspectiveCamera(20, w / h, 10, 4000); cam.position.set(0, S.camY ?? -32, 760); cam.lookAt(0, S.lookY ?? -32, 0);
  const lights = rig(scene, { key: S.key ?? { pos: [-280, 330, 360], w: 200, h: 160, power: 2.3 }, rim: S.rim ?? { pos: [330, 160, 220], w: 120, h: 260, power: 0.7 }, sky: S.sky ?? 1.35, size: 300 });
  const sum = accumulate(w, h, samples, scene, cam, lights, 0);
  const out = quad(FILM + `uniform sampler2D f;void main(){gl_FragColor=vec4(s(clamp(texture2D(f,v).rgb,0.,1.)),1.);}`, { f: { value: sum.texture } });
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(out.s, quadCam); const url = renderer.domElement.toDataURL("image/png"); sum.dispose(); return url;
}

const matte = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const put = (s, g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; s.add(o); return o; };
/** Pared y suelo unidos por una curva (ciclorama). */
function cyclorama(s, color, floorY, back = -90, radius = 60) {
  const p = new THREE.Shape(); p.moveTo(900, floorY); p.lineTo(back + radius, floorY); p.absarc(back + radius, floorY + radius, radius, -Math.PI / 2, -Math.PI, true); p.lineTo(back, 900); p.lineTo(back - 5, 900); p.lineTo(back - 5, floorY - 5); p.lineTo(900, floorY - 5);
  const g = new THREE.ExtrudeGeometry(p, { depth: 2400, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -1200); g.rotateY(-Math.PI / 2); const m = new THREE.Mesh(g, matte(color, 0.95)); m.receiveShadow = true; s.add(m);
}
function ribs(s, color, floorY, z, step = 15, r = 6.6) { const g = new THREE.CylinderGeometry(r, r, 900, 20), m = matte(color, 0.62); for (let x = -420; x <= 420; x += step) put(s, g, m, x, floorY + 450, z); }
/** Pantalla: canto fino y la captura, que emite su propio color (se lee igual que en la web). */
function screen(s, t, W, H, x, y, z, { bezel = 1.4, r = 2.6, depth = 3.2, color = "#0b0d10" } = {}) {
  const g = new THREE.Group(); const body = new THREE.Mesh(new RoundedBoxGeometry(W + bezel * 2, H + bezel * 2, depth, 6, Math.min(r, depth / 2 - 0.01)), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.5 })); body.castShadow = body.receiveShadow = true;
  const k = Math.max(0.2, r - bezel * 0.4), sh = new THREE.Shape(), a = W / 2, b = H / 2; sh.moveTo(-a + k, -b); sh.lineTo(a - k, -b); sh.absarc(a - k, -b + k, k, -Math.PI / 2, 0); sh.lineTo(a, b - k); sh.absarc(a - k, b - k, k, 0, Math.PI / 2); sh.lineTo(-a + k, b); sh.absarc(-a + k, b - k, k, Math.PI / 2, Math.PI); sh.lineTo(-a, -b + k); sh.absarc(-a + k, -b + k, k, Math.PI, 1.5 * Math.PI);
  const f = new THREE.ShapeGeometry(sh, 12), uv = f.attributes.uv, ps = f.attributes.position; const ia = t.image.width / t.image.height, sa = W / H; const su = ia > sa ? sa / ia : 1, sv = ia > sa ? 1 : ia / sa; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (ps.getX(i) / W) * su, 1 - sv + (ps.getY(i) / H + 0.5) * sv);
  const face = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ map: t })); face.position.z = depth / 2 + 0.06; g.add(body, face); g.position.set(x, y, z); s.add(g); return g;
}
const phone = (s, t, H, x, y, z) => screen(s, t, H * (390 / 760), H, x, y, z, { bezel: 1.7, r: 9, depth: 5, color: "#15181c" });

/** Casa a dos aguas, maciza. */
function house(s, f, W, H, D, x, z, c) { const p = new THREE.Shape(); p.moveTo(-W / 2, 0); p.lineTo(W / 2, 0); p.lineTo(W / 2, H); p.lineTo(0, H + W * 0.42); p.lineTo(-W / 2, H); return put(s, new THREE.ExtrudeGeometry(p, { depth: D, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 4 }), matte(c, 0.85), x, f, z - D / 2); }

const SETS = {
  /** Sensauto: grafito y paredes de lamas, como un taller limpio; dos discos como ruedas. */
  sensauto(s, t) { const f = -112; cyclorama(s, "#23272d", f, -130); ribs(s, "#2c3138", f, -92);
    const rim = matte("#0f1114", 0.45), hub = new THREE.MeshStandardMaterial({ color: "#aeb6bf", roughness: 0.28, metalness: 0.9 });
    for (const [x, z, R] of [[182, -34, 58]]) { const c = put(s, new THREE.TorusGeometry(R - 13, 13, 32, 96), rim, x, f + R, z); const d = put(s, new THREE.CylinderGeometry(R - 22, R - 22, 12, 72), hub, x, f + R, z); d.rotation.x = Math.PI / 2; c.scale.z = 1.25; for (let i = 0; i < 5; i++) { const h = put(s, new THREE.CylinderGeometry(9, 9, 14, 32), rim, x + Math.cos(i * 1.2566 + 0.3) * 20, f + R + Math.sin(i * 1.2566 + 0.3) * 20, z + 0.8); h.rotation.x = Math.PI / 2; } }
    put(s, new RoundedBoxGeometry(296, 14, 70, 5, 2), matte("#3a4048", 0.7), -38, f + 7, 0); screen(s, t.desk, 262, 164, -38, f + 14 + 83.5, 0); phone(s, t.phone, 118, 122, f + 61, 62);
    return { env: [0.2, 0.22, 0.25], sky: 1.5, key: { pos: [-280, 330, 360], w: 200, h: 160, power: 3.2 } }; },
  /** Atom Sport: hueso y negro; discos de peso apilados. */
  atom(s, t) { const f = -112; cyclorama(s, "#e9e5db", f, -110); const k = matte("#16181b", 0.55), b = matte("#3346f0", 0.5);
    const plate = (R, H, m, x, y, z) => { const c = put(s, new THREE.CylinderGeometry(R, R, H, 96), m, x, y + H / 2, z); put(s, new THREE.TorusGeometry(R - 5, 1.6, 12, 96), m, x, y + H, z).rotation.x = Math.PI / 2; return c; };
    let y = f; for (const [R, H, m] of [[62, 15, k], [62, 15, k], [52, 12, b], [40, 10, k]]) { plate(R, H, m, 176, y, -20); y += H + 0.8; } put(s, new THREE.CylinderGeometry(7, 7, 120, 40), new THREE.MeshStandardMaterial({ color: "#b8bcc2", roughness: 0.25, metalness: 0.95 }), 176, f + 60, -20);
    put(s, new RoundedBoxGeometry(286, 10, 64, 4, 1.6), k, -44, f + 5, 0); screen(s, t.desk, 262, 164, -44, f + 10 + 83.5, 0); phone(s, t.phone, 118, 112, f + 61, 66); return {}; },
  /** Pisos y Casas: cielo de Soria y casas a dos aguas. */
  pisos(s, t) { const f = -112; cyclorama(s, "#a9c4dd", f, -120); 
    house(s, f, 74, 112, 40, 158, -58, "#f3f1ec"); house(s, f, 56, 62, 40, 214, -22, "#e98c2b"); house(s, f, 50, 84, 40, -206, -56, "#f3f1ec"); 
    put(s, new RoundedBoxGeometry(286, 10, 64, 4, 1.6), matte("#f3f1ec"), -34, f + 5, 0); screen(s, t.desk, 262, 164, -34, f + 10 + 83.5, 0); phone(s, t.phone, 118, 122, f + 61, 66); return {}; },
  /** Amar Pilates: arena cálida, una pelota y un rodillo. */
  amar(s, t) { const f = -112; cyclorama(s, "#d9cbb8", f, -120); put(s, new THREE.SphereGeometry(50, 96, 64), matte("#8f9b86", 0.6), 178, f + 50, -26); const r = put(s, new THREE.CylinderGeometry(15, 15, 96, 64), matte("#efe7da", 0.85), -196, f + 48, -30); r.rotation.z = 0;
    put(s, new RoundedBoxGeometry(286, 12, 64, 5, 2), matte("#a9835d", 0.6), -36, f + 6, 0); screen(s, t.desk, 262, 164, -36, f + 12 + 83.5, 0); phone(s, t.phone, 118, 116, f + 61, 66); return {}; },
  /** CRM: azul de la marca, la pantalla y piezas de un mismo sistema, apiladas de formas distintas (sin objetos de ningún sector). */
  crm(s, t) { const f = -112; cyclorama(s, "#143f66", f, -130); const m = (c) => matte(c, 0.7);
    const U = 36, block = (c, x, level, z, w = 1, h = 1) => put(s, new RoundedBoxGeometry(U * w - 0.6, U * h - 0.6, U, 6, 3), m(c), x, f + U * (level + h / 2), z);
    block("#0c3858", 140, 1, -40, 1, 2); block("#0c3858", 158, 0, -40, 2); block("#e9eef3", 176, 1, -40); block("#7ea3c4", 184, 0, 8);
    put(s, new RoundedBoxGeometry(306, 10, 64, 4, 1.6), m("#0c3858"), -48, f + 5, 0);
    const W = 286, H = (W * t.desk.image.height) / t.desk.image.width; screen(s, t.desk, W, H, -48, f + 10 + H / 2 + 1.5, 0); return { sky: 1.6 }; },
  /** «Cómo funciona» (/software): el mismo estudio, vacío en el centro, donde la página dibuja la ficha. */
  ficha(s) { const f = -112; cyclorama(s, "#143f66", f, -130);
    const U = 34, block = (c, x, level, z, w = 1, h = 1) => put(s, new RoundedBoxGeometry(U * w - 0.6, U * h - 0.6, U, 6, 3), matte(c, 0.7), x, f + U * (level + h / 2), z);
    block("#0c3858", -122, 0, -46, 1, 2); block("#e9eef3", -106, 0, 6); block("#0c3858", 112, 0, -46, 2); block("#7ea3c4", 124, 1, -46); return { sky: 1.6 }; },
};
window.studio = { renderSet };
