"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion";

/**
 * Luz que sigue al cursor dentro de un contenedor. Escribe en el propio
 * contenedor la posición del cursor (`--gx`, `--gy`, en px) y su desviación
 * respecto al centro (`--px`, `--py`, de -1 a 1), y marca `data-glow` mientras
 * el cursor está dentro. Los hijos con la clase `glow` (globals.css) se mueven
 * con `transform`. Solo con ratón y sin movimiento reducido: en táctil no hace nada.
 */
export function usePointerGlow(ref: RefObject<HTMLElement | null>) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduced) return;
    let raf = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      // Si el contenedor está escalado (ScrollGrow), de píxeles de pantalla a los suyos
      const k = el.offsetWidth / r.width;
      el.style.setProperty("--gx", `${((x - r.left) * k).toFixed(1)}px`);
      el.style.setProperty("--gy", `${((y - r.top) * k).toFixed(1)}px`);
      el.style.setProperty("--px", (((x - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--py", (((y - r.top) / r.height) * 2 - 1).toFixed(3));
      el.setAttribute("data-glow", "");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      el.removeAttribute("data-glow");
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };

    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
      el.removeAttribute("data-glow");
    };
  }, [ref, fine, reduced]);
}

/** Contenedor con luz de cursor, para usarlo desde componentes de servidor. */
export function PointerGlow({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerGlow(ref);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
