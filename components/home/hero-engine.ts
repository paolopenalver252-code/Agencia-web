import { createHeroObject, type HeroState } from "./hero-object";

/**
 * Bucle del objeto del hero. No toca el DOM: funciona igual dentro del Web Worker
 * (hero-worker.ts, lo normal) que en la página, donde el navegador no sabe pintar
 * desde un worker. Recibe órdenes sueltas y él solo suaviza el movimiento.
 */

export type HeroOrder =
  | { type: "size"; width: number; height: number; ratio: number }
  | { type: "aim"; x: number; y: number }
  | { type: "progress"; value: number }
  | { type: "run"; on: boolean }
  | { type: "assemble" };

export type HeroSetup = {
  /** Cristal con refracción y sombras. */
  rich: boolean;
  /** Con la intro delante: empieza con las piezas separadas. */
  held: boolean;
  width: number;
  height: number;
  ratio: number;
};

/** Píxeles que se pintan como mucho: por encima no se aprecia y sí se nota en la fluidez. */
const MAX_PIXELS = 2.2e6;

/** Milisegundos entre fotogramas sin 3D: hay equipos que van a 30 Hz por ahorro de energía. */
const cadence = () =>
  new Promise<number>((done) => {
    const gaps: number[] = [];
    let last = 0;
    const step = (now: number) => {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 14) requestAnimationFrame(step);
      else done(Math.min(34, Math.max(16.7, gaps.sort((a, b) => a - b)[7])));
    };
    requestAnimationFrame(step);
  });

export async function runHero(canvas: HTMLCanvasElement | OffscreenCanvas, setup: HeroSetup, onLive: () => void, onFail: () => void) {
  const object = createHeroObject(canvas, { rich: setup.rich });
  const state: HeroState = { time: 0, x: 0, y: 0, progress: 0, enter: setup.held ? 1 : 0 };
  const aim = { x: 0, y: 0 };
  let size = { width: setup.width, height: setup.height, ratio: setup.ratio };
  /** Baja si el equipo no llega. */
  let quality = 1;
  let running = true;
  let dead = false;
  let frames = 0;
  let last = 0;
  let raf = 0;
  let assembling = -1;
  /** Avance del scroll; el objeto lo sigue con un poco de inercia. */
  let travel = 0;

  const resize = () => object.resize(size.width, size.height, Math.min(size.ratio, Math.sqrt(MAX_PIXELS / (size.width * size.height))) * quality);
  const lost = (e: Event) => {
    e.preventDefault();
    onFail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  resize();

  let beat = 16.7;
  let slow = 0;
  let quick = 0;
  let count = 0;
  let level = 0;
  // Vigila los fotogramas: si van lentos, primero menos resolución, luego cristal simple
  const watch = (delta: number) => {
    if (delta > 250) return;
    count++;
    if (delta > beat * 1.45) slow++;
    if (delta < beat * 0.7) quick++;
    if (count < 50) return;
    // Si la cadencia se midió con el equipo ocupado, se corrige
    if (quick > 12) beat = 16.7;
    if (slow > 22 && level < 3) {
      level++;
      if (level === 2) object.simplify();
      else quality *= 0.78;
      resize();
    }
    slow = quick = count = 0;
  };

  const tick = (now: number) => {
    raf = 0;
    if (dead || !running) return;
    const delta = last ? now - last : 16.7;
    last = now;
    const dt = Math.min(delta, 50) / 1000;
    state.time += dt;
    if (assembling >= 0) {
      assembling = Math.min(1, assembling + dt / 2);
      state.enter = assembling === 1 ? 0 : Math.pow(2, -10 * assembling);
      if (assembling === 1) assembling = -1;
    }
    const ease = 1 - Math.exp(-dt * 3.2);
    state.x += (aim.x - state.x) * ease;
    state.y += (aim.y - state.y) * ease;
    state.progress += (travel - state.progress) * (1 - Math.exp(-dt * 6));
    object.render(state);
    // El primer fotograma estrena texturas y pasadas: se enseña a partir del segundo
    if (++frames === 2) onLive();
    if (frames > 10) watch(delta);
    raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (raf || dead || !running || !ready) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  let ready = false;
  const prepare = async () => {
    [beat] = await Promise.all([cadence(), object.prepare()]);
    if (dead) return;
    ready = true;
    wake();
  };
  void prepare().catch(onFail);

  return {
    send(order: HeroOrder) {
      if (order.type === "size") {
        size = order;
        resize();
      } else if (order.type === "aim") Object.assign(aim, { x: order.x, y: order.y });
      else if (order.type === "progress") {
        travel = order.value;
        if (!frames) state.progress = travel;
      }
      else if (order.type === "assemble") assembling = 0;
      else {
        running = order.on;
        wake();
      }
    },
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      object.dispose();
    },
  };
}
