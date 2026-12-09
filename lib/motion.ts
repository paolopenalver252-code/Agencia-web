"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

/**
 * Motor de movimiento de Potenaris: sin dependencias.
 *
 * Un único listener de scroll y resize, agrupado en un requestAnimationFrame,
 * reparte el progreso a los elementos registrados. Cada elemento solo se
 * calcula mientras está cerca del viewport (IntersectionObserver). Los
 * consumidores escriben variables CSS o transforms; nunca estado de React
 * por frame.
 */

export type ScrollFrame = {
  /** 0 cuando el borde superior entra por abajo, 1 cuando el inferior sale por arriba. */
  through: number;
  /** Progreso de un contenedor alto con hijo sticky: 0 al fijarse, 1 al soltarse. */
  pinned: number;
  /** Posición del elemento respecto al viewport (px). */
  top: number;
  height: number;
  viewport: number;
};

type Entry = { el: HTMLElement; cb: (f: ScrollFrame) => void; near: boolean };

const entries = new Set<Entry>();
let raf = 0;
let io: IntersectionObserver | null = null;
let listening = false;

function frameFor(entry: Entry, vh: number): ScrollFrame {
  const r = entry.el.getBoundingClientRect();
  const through = clamp01((vh - r.top) / (vh + r.height));
  const span = r.height - vh;
  const pinned = span > 0 ? clamp01(-r.top / span) : r.top <= 0 ? 1 : 0;
  return { through, pinned, top: r.top, height: r.height, viewport: vh };
}

/**
 * Un frame: primero todas las lecturas de posición, después todas las
 * escrituras. Así la página se maqueta una sola vez por frame, en vez de
 * una vez por sección (que era lo que más bloqueaba en móviles modestos).
 */
function tick() {
  raf = 0;
  const vh = window.innerHeight;
  const batch: [Entry, ScrollFrame][] = [];
  for (const e of entries) if (e.near) batch.push([e, frameFor(e, vh)]);
  for (const [e, f] of batch) e.cb(f);
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(tick);
}

function ensureListening() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  io = new IntersectionObserver(
    (list) => {
      schedule();
      for (const item of list) {
        for (const e of entries) {
          if (e.el === item.target) {
            e.near = item.isIntersecting;
          }
        }
      }
    },
    { rootMargin: "25% 0px 25% 0px" }
  );
}

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Interpola el progreso p dentro del tramo [a, b] → 0..1. */
export function range(p: number, a: number, b: number) {
  return clamp01((p - a) / (b - a));
}

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function useScrollFrame(ref: RefObject<HTMLElement | null>, cb: (f: ScrollFrame) => void, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    ensureListening();
    // Hasta que el observador confirme que está cerca, no se mide.
    const entry: Entry = { el, cb, near: false };
    entries.add(entry);
    io!.observe(el);
    return () => {
      io?.unobserve(el);
      entries.delete(entry);
    };
    // El callback se captura una vez por montaje: los consumidores trabajan con refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, enabled]);
}

const subscribers = new Map<string, (cb: () => void) => () => void>();

function subscribeMedia(query: string) {
  let sub = subscribers.get(query);
  if (!sub) {
    sub = (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    };
    subscribers.set(query, sub);
  }
  return sub;
}

function useMedia(query: string, server = false) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => server
  );
}

export function useReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

export function useFinePointer() {
  return useMedia("(hover: hover) and (pointer: fine)");
}

export function useIsDesktop() {
  return useMedia("(min-width: 64rem)");
}
