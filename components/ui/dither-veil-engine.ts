import { Mesh, Program, Renderer, RenderTarget, Texture, Triangle } from "ogl";

/**
 * Motor del tramado de la fotografía del hero.
 *
 * Adaptado de DitherVeil, de React Bits (https://reactbits.dev), de David Haz.
 * Licencia en `react-bits.LICENSE.md`: se puede usar en una web, pero el
 * componente en sí no se puede vender ni redistribuir.
 *
 * Cambios respecto al original, para integrarlo sobre una foto ya pintada:
 * - Arranca mostrando la foto original y el tramado aparece después sobre ella
 *   (el original entra desde un fondo oscuro).
 * - Respeta el `object-position` de la foto, que está debajo con `object-cover`.
 * - El cursor se escucha en la sección: los textos del hero quedan por encima.
 *   Solo cuenta si está cerca del personaje, y fuera de ahí no se dibuja nada.
 * - Solo difusión de error, sin otros tramados, ráfagas ni deambular, y con
 *   fundido continuo entre tramado y foto.
 */

export type DitherVeilOptions = {
  pixelSize: number;
  levels: number;
  inkColor: string;
  paperColor: string;
  contrast: number;
  brightness: number;
  /** Curva de tono: 1 respeta la foto; con pocos niveles conviene subirla. */
  gamma: number;
  revealRadius: number;
  softness: number;
  linger: number;
};

type Rgb = [number, number, number];

const MASK_SCALE = 0.5;
const HOLD = 1.6;
/** Paso de la foto al tramado al cargar: corto, los puntos deben verse ya (2026-12-04). */
const INTRO_MS = 450;
/** Mientras la capa o los textos se mueven al cargar, cada cuánto se rehace la zona limpia. */
const WATCH_MS = 120;
const RESIZE_SETTLE_MS = 200;
/** Resolución de la máscara de los textos: va difuminada, no necesita más. */
const CLEAR_SCALE = 0.5;
const TOUCH_HOLD_MS = 450;
/** Por debajo de esta luminosidad, un píxel de la foto es el personaje, no el fondo. */
const SUBJECT_LUMA = 0.96;

/** Opacidad con la que se ve un elemento (la suya por la de sus ancestros), animaciones incluidas. */
function shownOpacity(el: Element | null): number {
  let a = 1;
  for (; el && a > 0.01; el = el.parentElement) a *= Number(getComputedStyle(el).opacity);
  return a;
}

// Pesos de Floyd-Steinberg en plano (dx, dy, peso): se recorren millones de veces.
const FLOYD = [1, 0, 7 / 16, -1, 1, 3 / 16, 0, 1, 5 / 16, 1, 1, 1 / 16];

const hexToRgb = (hex: string): Rgb => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const coverScale = (w: number, h: number, iw: number, ih: number): [number, number] => {
  const ratio = w / h / (iw / ih);
  return ratio > 1 ? [1, 1 / ratio] : [ratio, 1];
};

/** Difusión de error de Floyd-Steinberg en serpentina, sobre la luminosidad. */
function diffuse(pixels: Uint8ClampedArray, cols: number, rows: number, levels: number, grade: (v: number) => number) {
  const values = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    values[i] = grade((0.2126 * pixels[i * 4] + 0.7152 * pixels[i * 4 + 1] + 0.0722 * pixels[i * 4 + 2]) / 255);
  }
  const steps = levels - 1;
  // Umbral con un poco de ruido: donde la foto cae justo en un nivel, la difusión
  // sola deja una zona plana. El error se sigue repartiendo, así que el tono no cambia.
  const jitter = 0.32 / steps;
  let seed = 0x2f6e2b1;
  const out = new Uint8Array(cols * rows * 4);
  for (let y = 0; y < rows; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir > 0 ? i : cols - 1 - i;
      const p = y * cols + x;
      const old = values[p];
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      const noise = ((seed >>> 0) / 4294967296 - 0.5) * jitter;
      // El blanco puro y el negro puro no se tocan: el fondo sigue limpio.
      const held = old >= 1 || old <= 0 ? old : old + noise;
      const q = Math.min(steps, Math.max(0, Math.round(held * steps))) / steps;
      const err = old - q;
      const byte = Math.round(q * 255);
      out[p * 4] = out[p * 4 + 1] = out[p * 4 + 2] = byte;
      out[p * 4 + 3] = 255;
      for (let k = 0; k < FLOYD.length; k += 3) {
        const nx = x + FLOYD[k] * dir;
        const ny = y + FLOYD[k + 1];
        if (nx >= 0 && nx < cols && ny < rows) values[ny * cols + nx] += err * FLOYD[k + 2];
      }
    }
  }
  return out;
}

const vertex = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const maskFragment = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D tPrev;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
uniform float uHold;

in vec2 vUv;
out vec4 fragColor;

float strokeDistance(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * uHold;
  float d = strokeDistance(p, uFrom, uTo);
  trail = max(trail, clamp((uRadius - d) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}
`;

const viewFragment = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D tImage;
uniform sampler2D tMask;
uniform sampler2D tDiffused;
uniform vec2 uResolution;
uniform vec2 uCover;
uniform vec2 uShift;
uniform float uCell;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uIntro;
uniform float uHold;
uniform sampler2D tClear;
uniform vec3 uGrade;

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cell = floor(px / uCell);
  vec3 level = texelFetch(tDiffused, ivec2(cell), 0).rgb;
  vec3 dithered = mix(uInk, uPaper, level);
  vec3 photo = texture(tImage, (vUv - 0.5) * uCover + 0.5 + uShift).rgb;

  // Fundido continuo: el original cambia celda a celda con un orden de Bayer,
  // y en un tramado tan fino eso deja un borde arañado.
  float mask = clamp(texture(tMask, vUv).r * uHold, 0.0, 1.0);
  // Alrededor de las letras de los textos superpuestos, la foto sin tramado
  // Bajo los textos: el mismo tono que el tramado en promedio (misma tinta y
  // misma curva), pero liso. Si se mostrara la foto, su color cálido haría
  // mancha entre los puntos tintados.
  float lum = dot(photo, vec3(0.2126, 0.7152, 0.0722));
  float graded = pow(clamp((lum - 0.5) * uGrade.x + 0.5 + uGrade.y, 0.0, 1.0), uGrade.z);
  vec3 smoothTone = mix(uInk, uPaper, graded);
  float clear = smoothstep(0.06, 0.75, texture(tClear, vUv).r);
  vec3 base = mix(dithered, smoothTone, clear);
  // El cursor y la entrada sí revelan la foto original
  float shown = max(smoothstep(0.0, 1.0, mask), uIntro);
  fragColor = vec4(mix(base, photo, shown), 1.0);
}
`;

/** Arranca el efecto dentro de `container`. Devuelve la función que lo destruye. */
export function startDitherVeil(container: HTMLElement, src: string, options: DitherVeilOptions) {
  const events = (container.closest("section") ?? container) as HTMLElement;
  const photoEl = container.parentElement?.querySelector("img") ?? null;

  // En móvil y tableta, algo menos de resolución: tramar un lienzo tan denso bloquea.
  const maxDpr = container.clientWidth < 1024 ? 1.5 : 2;
  const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, maxDpr), alpha: false, antialias: false });
  const gl = renderer.gl;
  const canvas = gl.canvas;
  // pixelated mientras dura el acercamiento (lo quita watchMotion): la capa va
  // escalada y, con el suavizado normal, los puntos de un píxel se emborronan en gris.
  canvas.style.cssText = "display:block;width:100%;height:100%;opacity:0;image-rendering:pixelated";
  container.appendChild(canvas);

  const gl2 = gl as WebGL2RenderingContext;
  const floatMask = renderer.isWebgl2 && !!renderer.getExtension("EXT_color_buffer_float");
  const geometry = new Triangle(gl);

  const imageTexture = new Texture(gl, { minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
  // Máscara de los textos superpuestos: las letras con un halo difuminado
  const clearCanvas = document.createElement("canvas");
  const clearContext = clearCanvas.getContext("2d")!;
  const clearTexture = new Texture(gl, {
    image: new Uint8Array([0, 0, 0, 255]),
    width: 1,
    height: 1,
    generateMipmaps: false,
    minFilter: gl.LINEAR,
    magFilter: gl.LINEAR,
  });
  const diffusedTexture = new Texture(gl, {
    image: new Uint8Array(4),
    width: 1,
    height: 1,
    generateMipmaps: false,
    flipY: false,
    minFilter: gl.NEAREST,
    magFilter: gl.NEAREST,
  });

  const createMask = (w: number, h: number) =>
    new RenderTarget(gl, {
      width: w,
      height: h,
      depth: false,
      type: floatMask ? gl2.HALF_FLOAT : gl.UNSIGNED_BYTE,
      internalFormat: floatMask ? gl2.RGBA16F : gl.RGBA,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
    });
  const destroyMask = (target: RenderTarget) => {
    gl.deleteFramebuffer(target.buffer);
    gl.deleteTexture(target.texture.texture);
  };
  let masks = [createMask(2, 2), createMask(2, 2)];

  const maskUniforms = {
    tPrev: { value: masks[0].texture },
    uSize: { value: [1, 1] },
    uFrom: { value: [0, 0] },
    uTo: { value: [0, 0] },
    uRadius: { value: 1 },
    uSoftness: { value: options.softness },
    uStrength: { value: 0 },
    uFade: { value: 1 },
    uHold: { value: HOLD },
  };
  const viewUniforms = {
    tImage: { value: imageTexture },
    tMask: { value: masks[0].texture },
    tDiffused: { value: diffusedTexture },
    uResolution: { value: [1, 1] },
    uCover: { value: [1, 1] as [number, number] },
    uShift: { value: [0, 0] },
    uCell: { value: 2 },
    uInk: { value: hexToRgb(options.inkColor) },
    uPaper: { value: hexToRgb(options.paperColor) },
    uIntro: { value: 1 },
    uHold: { value: HOLD },
    tClear: { value: clearTexture },
    uGrade: { value: [options.contrast, options.brightness, options.gamma] },
  };
  const program = (fragment: string, uniforms: Record<string, { value: unknown }>) =>
    new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false });
  const maskMesh = new Mesh(gl, { geometry, program: program(maskFragment, maskUniforms) });
  const viewMesh = new Mesh(gl, { geometry, program: program(viewFragment, viewUniforms) });

  const sampler = document.createElement("canvas");
  const samplerContext = sampler.getContext("2d", { willReadFrequently: true })!;

  let image: HTMLImageElement | null = null;
  let introStart = 0;
  let diffusedKey = "";
  let width = 1;
  let height = 1;
  let position: [number, number] = [0.5, 0.5];
  let subjectLeft = 0;
  let visible = true;
  let settling = false;
  let shownOnce = false;
  let raf = 0;
  let last = performance.now();
  let trailUntil = 0;
  let presence = 0;
  let settleTimer = 0;
  let touchTimer = 0;
  const pointer = { x: 0, y: 0, inside: false, fresh: true };
  const brush = { x: 0, y: 0, px: 0, py: 0 };

  // Bajo los textos marcados con data-dither-clear se ve la foto, sin tramado,
  // para que se lean igual que sin el efecto. La zona limpia sigue la forma de
  // cada letra: se dibujan en un lienzo, en su posición real, con un halo
  // difuminado proporcional a su tamaño. Así el tramado llega hasta el texto
  // sin dejar un recuadro.
  const drawClearMask = () => {
    const origin = container.getBoundingClientRect();
    // Si la capa está escalada (acercamiento inicial), de píxeles de pantalla a los suyos
    const k = width / (origin.width || width);
    const w = Math.max(1, Math.round(width * CLEAR_SCALE));
    const h = Math.max(1, Math.round(height * CLEAR_SCALE));
    clearCanvas.width = w;
    clearCanvas.height = h;
    const ctx = clearContext;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = ctx.strokeStyle = ctx.shadowColor = "#fff";
    ctx.lineJoin = "round";
    const range = document.createRange();
    for (const el of events.querySelectorAll("[data-dither-clear]")) {
      if (!el.getClientRects().length) continue;
      // La zona limpia aparece con el texto: mientras este no se ve (entra tras la
      // intro), el tramado sigue entero; al aparecer, se aclara a la vez.
      const alpha = shownOpacity(el);
      if (alpha < 0.01) continue;
      ctx.globalAlpha = alpha;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        const style = getComputedStyle(node.parentElement!);
        const size = parseFloat(style.fontSize);
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const ascent = ctx.measureText("Hg").fontBoundingBoxAscent || size * 0.9;
        const upper = style.textTransform === "uppercase";
        // El halo no escala con el lienzo: se ajusta a mano
        // Mínimo para las etiquetas pequeñas: si no, el tramado se les echa encima
        ctx.lineWidth = Math.max(size * 0.24, 7);
        ctx.shadowBlur = Math.max(size * 0.6, 16) * CLEAR_SCALE;
        for (let i = 0; i < text.length; i++) {
          if (!text[i].trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          const ch = upper ? text[i].toUpperCase() : text[i];
          ctx.save();
          ctx.scale(CLEAR_SCALE * k, CLEAR_SCALE * k);
          const x = r.left - origin.left;
          const y = r.top - origin.top + ascent;
          // Dos pasadas: núcleo sólido y halo más intenso
          for (let pass = 0; pass < 2; pass++) {
            ctx.strokeText(ch, x, y);
            ctx.fillText(ch, x, y);
          }
          ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
    clearTexture.image = clearCanvas;
    clearTexture.width = w;
    clearTexture.height = h;
    clearTexture.needsUpdate = true;
  };

  const radius = () => Math.min(options.revealRadius, width * 0.22);

  const layout = () => {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    viewUniforms.uResolution.value = [canvas.width, canvas.height];
    maskUniforms.uSize.value = [width, height];
    drawClearMask();
    const mw = Math.max(2, Math.round(width * MASK_SCALE));
    const mh = Math.max(2, Math.round(height * MASK_SCALE));
    if (mw !== masks[0].width || mh !== masks[0].height) {
      masks.forEach(destroyMask);
      masks = [createMask(mw, mh), createMask(mw, mh)];
    }
    // La foto cambia de encuadre según el ancho: se lee de la propia imagen.
    if (photoEl) {
      const [px, py] = getComputedStyle(photoEl)
        .objectPosition.split(" ")
        .map((v) => parseFloat(v) / 100);
      position = [Number.isFinite(px) ? px : 0.5, Number.isFinite(py) ? py : 0.5];
    }
    if (image) {
      const cover = coverScale(canvas.width, canvas.height, image.naturalWidth, image.naturalHeight);
      viewUniforms.uCover.value = cover;
      // uv de la textura con el eje y hacia arriba (flipY): por eso el signo.
      viewUniforms.uShift.value = [(1 - cover[0]) * (position[0] - 0.5), -(1 - cover[1]) * (position[1] - 0.5)];
    }
  };

  const updateDiffusion = (cell: number) => {
    if (!image) return;
    const cols = Math.ceil(canvas.width / cell);
    const rows = Math.ceil(canvas.height / cell);
    const key = [cols, rows, canvas.width, canvas.height, position.join()].join("|");
    if (key === diffusedKey) return;
    diffusedKey = key;
    const [cx, cy] = viewUniforms.uCover.value;
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    sampler.width = cols;
    sampler.height = rows;
    samplerContext.imageSmoothingEnabled = true;
    samplerContext.imageSmoothingQuality = "high";
    samplerContext.fillStyle = options.paperColor;
    samplerContext.fillRect(0, 0, cols, rows);
    const sx = (1 - cx) * position[0] * iw;
    const sy = (1 - cy) * position[1] * ih;
    const sw = ((cols * cell) / canvas.width) * cx * iw;
    const sh = ((rows * cell) / canvas.height) * cy * ih;
    const x1 = Math.min(sx + sw, iw);
    const y1 = Math.min(sy + sh, ih);
    samplerContext.drawImage(image, sx, sy, x1 - sx, y1 - sy, 0, 0, ((x1 - sx) / sw) * cols, ((y1 - sy) / sh) * rows);
    const grade = (v: number) =>
      Math.pow(Math.min(1, Math.max(0, (v - 0.5) * options.contrast + 0.5 + options.brightness)), options.gamma);
    const pixels = samplerContext.getImageData(0, 0, cols, rows).data;
    diffusedTexture.image = diffuse(pixels, cols, rows, options.levels, grade);
    diffusedTexture.width = cols;
    diffusedTexture.height = rows;
    diffusedTexture.needsUpdate = true;
  };

  const frame = (now: number) => {
    raf = 0;
    if (!image || settling) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    presence += ((pointer.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));

    if (pointer.fresh) {
      brush.x = brush.px = pointer.x;
      brush.y = brush.py = pointer.y;
      pointer.fresh = false;
    } else {
      const follow = 1 - Math.exp(-dt / 0.05);
      brush.x += (pointer.x - brush.x) * follow;
      brush.y += (pointer.y - brush.y) * follow;
    }

    if (presence > 0.002) trailUntil = now + options.linger * 1000 + 150;

    maskUniforms.tPrev.value = masks[0].texture;
    maskUniforms.uFrom.value = [brush.px, brush.py];
    maskUniforms.uTo.value = [brush.x, brush.y];
    maskUniforms.uRadius.value = radius() * (0.45 + 0.55 * presence);
    maskUniforms.uStrength.value = presence;
    maskUniforms.uFade.value = Math.max(dt / options.linger, floatMask ? 0 : 1.5 / 255);
    renderer.render({ scene: maskMesh, target: masks[1] });
    masks.reverse();
    brush.px = brush.x;
    brush.py = brush.y;

    // En móvil y tableta la pantalla es más densa y la foto más pequeña: grano más fino.
    const size = width < 1024 ? options.pixelSize / 2 : options.pixelSize;
    const cell = Math.max(1, Math.round(size * renderer.dpr));
    updateDiffusion(cell);

    const intro = Math.min(1, (now - introStart) / INTRO_MS);
    viewUniforms.tMask.value = masks[0].texture;
    viewUniforms.uCell.value = cell;
    viewUniforms.uIntro.value = 1 - intro * intro * (3 - 2 * intro);
    renderer.render({ scene: viewMesh });

    if (!shownOnce) {
      // El primer fotograma es la foto tal cual: el relevo con la imagen no se nota.
      canvas.style.opacity = "1";
      shownOnce = true;
    }

    const busy = pointer.inside || presence > 0.002 || now < trailUntil || intro < 1;
    if (busy && visible) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (raf || !visible || settling) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const onResize = () => {
    if (container.clientWidth === width && container.clientHeight === height) return;
    // Mientras cambia el tamaño se ve la foto: difundir en cada paso daría tirones.
    settling = true;
    canvas.style.opacity = "0";
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      settling = false;
      layout();
      shownOnce = false;
      wake();
    }, RESIZE_SETTLE_MS);
  };

  const measureSubject = (source: HTMLImageElement) => {
    const w = 64;
    const h = 36;
    sampler.width = w;
    sampler.height = h;
    samplerContext.drawImage(source, 0, 0, w, h);
    const data = samplerContext.getImageData(0, 0, w, h).data;
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        const p = (y * w + x) * 4;
        if ((0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255 < SUBJECT_LUMA) {
          subjectLeft = x / w;
          return;
        }
      }
    }
  };

  const nearSubject = (x: number, y: number) => {
    if (y < 0 || y > height || x < 0 || x > width) return false;
    const [cx] = viewUniforms.uCover.value;
    const left = ((subjectLeft - (1 - cx) * position[0]) / cx) * width;
    return x > left - radius();
  };

  const locate = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    // La capa puede estar escalada (acercamiento inicial)
    const k = width / (rect.width || width);
    pointer.x = (e.clientX - rect.left) * k;
    pointer.y = (e.clientY - rect.top) * k;
    const near = nearSubject(pointer.x, pointer.y);
    if (near && !pointer.inside) pointer.fresh = true;
    const changed = near !== pointer.inside;
    pointer.inside = near;
    if (near || changed) wake();
  };
  const onLeave = () => {
    window.clearTimeout(touchTimer);
    pointer.inside = false;
    wake();
  };
  // Con el dedo no hay «encima»: al soltar, la zona revelada dura un momento
  // (un toque es muy breve) y se apaga sola.
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    window.clearTimeout(touchTimer);
    touchTimer = window.setTimeout(onLeave, TOUCH_HOLD_MS);
  };
  // Al levantar el dedo el navegador también lanza pointerleave: no debe cortar la espera.
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== "touch") onLeave();
  };
  const passive = { passive: true } as const;
  events.addEventListener("pointermove", locate, passive);
  events.addEventListener("pointerdown", locate, passive);
  events.addEventListener("pointerup", onUp, passive);
  events.addEventListener("pointerleave", onPointerLeave, passive);
  events.addEventListener("pointercancel", onLeave, passive);

  const resizeObserver = new ResizeObserver(onResize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });

  const img = new Image();
  let destroyed = false;
  let watchRaf = 0;
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(watchRaf);
    window.clearTimeout(settleTimer);
    window.clearTimeout(touchTimer);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    img.onload = null;
    events.removeEventListener("pointermove", locate);
    events.removeEventListener("pointerdown", locate);
    events.removeEventListener("pointerup", onUp);
    events.removeEventListener("pointerleave", onPointerLeave);
    events.removeEventListener("pointercancel", onLeave);
    canvas.removeEventListener("webglcontextlost", destroy);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
  // Si se pierde el contexto de WebGL, queda la foto original debajo.
  canvas.addEventListener("webglcontextlost", destroy);

  // El efecto arranca nada más cargar: la capa aún hace el acercamiento con la
  // foto y los textos marcados quizá aún no han entrado (con la intro,
  // esperan en pausa a que se abra). Mientras esas animaciones duran, la zona limpia se rehace
  // cada vez que algo se ha movido (en las esperas no se dibuja nada) y, al
  // terminar, una última vez.
  const watchMotion = () => {
    const clear = [...events.querySelectorAll("[data-dither-clear]")];
    const anims = document.getAnimations().filter((a) => {
      const t = a.effect instanceof KeyframeEffect ? a.effect.target : null;
      return !!t && (t === container || clear.some((el) => el === t || el.contains(t) || t.contains(el)));
    });
    // En reposo, el escalado de siempre (en móvil el lienzo va a menos resolución)
    const settle = () => canvas.style.removeProperty("image-rendering");
    if (!anims.length) return settle();
    let key = "";
    let drawn = 0;
    const tick = (now: number) => {
      // Dibujar las letras con halo cuesta: como mucho, cada WATCH_MS (el halo es difuso)
      if (now - drawn >= WATCH_MS) {
        let next = "";
        for (const el of [container, ...clear]) {
          const r = el.getBoundingClientRect();
          next += `${r.left.toFixed(1)},${r.top.toFixed(1)},${r.width.toFixed(1)},${shownOpacity(el).toFixed(2)};`;
        }
        if (next !== key) {
          key = next;
          drawn = now;
          drawClearMask();
          wake();
        }
      }
      watchRaf = requestAnimationFrame(tick);
    };
    watchRaf = requestAnimationFrame(tick);
    Promise.allSettled(anims.map((a) => a.finished)).then(() => {
      cancelAnimationFrame(watchRaf);
      if (destroyed) return;
      settle();
      drawClearMask();
      wake();
    });
  };

  img.decoding = "async";
  img.onload = () => {
    image = img;
    imageTexture.image = img;
    measureSubject(img);
    layout();
    introStart = performance.now();
    wake();
    watchMotion();
  };
  img.src = src;

  layout();
  resizeObserver.observe(container);
  intersectionObserver.observe(container);

  return destroy;
}
