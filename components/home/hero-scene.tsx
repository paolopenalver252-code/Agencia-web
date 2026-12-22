"use client";

import { useEffect, useRef } from "react";
import { INTRO_REVEAL } from "@/lib/intro";
import { clamp01, range, useReducedMotion, useScrollFrame } from "@/lib/motion";
import type { HeroOrder, HeroSetup } from "./hero-engine";

/**
 * Pone en marcha el hero: el objeto 3D se prepara y se pinta en un Web Worker
 * (hero-worker.ts) y aquí solo quedan las órdenes: tamaño, cursor y el avance del
 * scroll, que reparte lib/motion.ts y que también retira el titular. Mientras tanto,
 * y siempre que no haya 3D, se ve la imagen fija, render de la misma escena.
 *
 * Niveles (EXP-005 de Potenaris Brain): completo en escritorio, ligero en tableta (en teléfono, HeroPieces)
 * (cristal sin refracción, sin sombras dinámicas, menos resolución) y fijo sin la
 * clase `hero-3d` (la pone el script del <head>) o si WebGL falla. Si el equipo no
 * llega, baja de nivel en marcha.
 */
export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  /** El recorrido, solo mientras haya 3D. */
  const path = useRef<HTMLElement | null>(null);
  const post = useRef<((order: HeroOrder) => void) | null>(null);
  const travel = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    const host = ref.current;
    const track = host?.closest<HTMLElement>(".hero-track");
    const stage = host?.parentElement;
    const title = track?.querySelector<HTMLElement>("h1");
    const veil = track?.querySelector<HTMLElement>(".hero-veil");
    if (!host || !track || !stage || !title || !root.classList.contains("hero-3d")) return;

    let dead = false;
    path.current = track;
    const undo: (() => void)[] = [
      () => {
        path.current = null;
        for (const el of [title, veil]) el?.removeAttribute("style");
      },
    ];
    const stop = () => {
      dead = true;
      undo.splice(0).reverse().forEach((f) => f());
    };
    // Sin WebGL o si algo falla: imagen fija y sin recorrido
    const fail = () => {
      if (dead) return;
      stop();
      root.classList.remove("hero-3d");
    };

    /** Lienzo nuevo cada vez: uno ya cedido al worker no se puede volver a usar. */
    const launch = async (setup: HeroSetup, onLive: () => void) => {
      const canvas = document.createElement("canvas");
      host.append(canvas);
      undo.push(() => canvas.remove());
      if ("transferControlToOffscreen" in canvas && typeof Worker !== "undefined") {
        const worker = new Worker(new URL("./hero-worker.ts", import.meta.url), { type: "module" });
        undo.push(() => worker.terminate());
        worker.onmessage = (e) => (e.data === "live" ? onLive() : fail());
        worker.onerror = fail;
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ type: "start", canvas: offscreen, ...setup }, [offscreen]);
        return (order: HeroOrder) => worker.postMessage(order);
      }
      const { runHero } = await import("./hero-engine");
      if (dead) return () => {};
      const engine = await runHero(canvas, setup, onLive, fail);
      undo.push(engine.stop);
      return engine.send;
    };

    const start = async () => {
      const rich = matchMedia("(min-width: 64rem) and (pointer: fine)").matches;
      const held = root.classList.contains("intro-hold");
      const frame = () => ({ width: stage.clientWidth, height: stage.clientHeight, ratio: Math.min(devicePixelRatio || 1, rich ? 1.5 : 1.25) });
      const send = await launch({ rich, held, ...frame() }, () => {
        if (!dead) stage.dataset.live = "";
      });
      undo.push(() => delete stage.dataset.live);
      if (dead) return;

      if (held) {
        const assemble = () => send({ type: "assemble" });
        if (root.classList.contains("intro-hold")) document.addEventListener(INTRO_REVEAL, assemble, { once: true });
        else assemble();
        undo.push(() => document.removeEventListener(INTRO_REVEAL, assemble));
      }

      let size = "";
      const ro = new ResizeObserver(() => {
        const next = frame();
        const key = Object.values(next).join();
        if (key === size) return;
        if (size) send({ type: "size", ...next });
        size = key;
      });
      ro.observe(stage);
      const io = new IntersectionObserver(([e]) => send({ type: "run", on: e.isIntersecting }));
      io.observe(track);
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || scrollY > innerHeight * 1.8) return;
        send({ type: "aim", x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 });
      };
      addEventListener("pointermove", onMove, { passive: true });
      undo.push(() => {
        ro.disconnect();
        io.disconnect();
        removeEventListener("pointermove", onMove);
      });
      post.current = send;
      if (travel.current) send({ type: "progress", value: travel.current });
      undo.push(() => (post.current = null));
    };

    // Después de lo importante: cuando la página ha cargado
    const run = () => void start().catch(fail);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const queue = () => (timer = setTimeout(run, 60));
    if (document.readyState === "complete") queue();
    else addEventListener("load", queue, { once: true });

    return () => {
      removeEventListener("load", queue);
      clearTimeout(timer);
      stop();
    };
  }, []);

  // Recorrido: el titular se retira y el objeto se abre; al subir, se deshace
  useScrollFrame(
    path,
    (f) => {
      const track = path.current;
      if (!track) return;
      const p = clamp01(-f.top / f.height);
      if (p === travel.current) return;
      travel.current = p;
      post.current?.({ type: "progress", value: p });
      const title = track.querySelector<HTMLElement>("h1");
      const veil = track.querySelector<HTMLElement>(".hero-veil");
      const out = range(p, 0.02, 0.19) ** 2;
      if (title) {
        title.style.transform = out ? `translateY(${(-45 * out).toFixed(2)}%)` : "";
        title.style.opacity = out ? (1 - out).toFixed(3) : "";
        title.style.visibility = out === 1 ? "hidden" : "";
      }
      if (veil) veil.style.opacity = (1 - range(p, 0.12, 0.42)).toFixed(3);
    },
    !reduced,
  );

  return <div ref={ref} aria-hidden className="hero-canvas" />;
}
