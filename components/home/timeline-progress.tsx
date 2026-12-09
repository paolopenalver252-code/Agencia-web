"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Cambio de texto con una entrada corta (número y nombre del paso actual). */
function swapText(el: Element, text: string) {
  if (el.textContent === text) return;
  el.textContent = text;
  el.animate(
    [
      { opacity: 0, transform: "translate3d(0, 0.4em, 0)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
  );
}

/**
 * Línea de recorrido que se rellena con el scroll. Marca como activos los
 * pasos que ya ha alcanzado (`data-active` en cada `[data-step]`) y como
 * actual el último (`data-current`), y mantiene al día el indicador de la
 * columna fija: número y nombre del paso (`[data-method-n]`,
 * `[data-method-name]`) y los segmentos de avance (`[data-seg]`).
 *
 * Mientras funciona, la sección lleva `data-live`. Sin JS o con movimiento
 * reducido no lo lleva: la línea aparece completa, sin paso destacado, y la
 * columna fija muestra su versión estática.
 */
export function TimelineProgress({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const current = useRef(-2);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section || reduced) return;
    section.setAttribute("data-live", "");
    return () => section.removeAttribute("data-live");
  }, [reduced]);

  useScrollFrame(
    ref,
    (f) => {
      const list = ref.current;
      if (!list) return;
      // La punta de la línea va a la altura del 60 % del viewport
      const tip = f.viewport * 0.6 - f.top;
      const p = Math.min(1, Math.max(0, tip / f.height));
      fillRef.current?.style.setProperty("transform", `scaleY(${p.toFixed(4)})`);
      const dot = tipRef.current;
      if (dot) {
        // La línea deja 1,5rem libres arriba y abajo
        dot.style.transform = `translate3d(0, ${(p * (f.height - 48)).toFixed(1)}px, 0)`;
        dot.style.opacity = p > 0.004 && p < 0.996 ? "1" : "0";
      }

      const steps = list.querySelectorAll<HTMLElement>("[data-step]");
      let last = -1;
      steps.forEach((s, i) => {
        const on = s.offsetTop + 40 <= tip;
        s.toggleAttribute("data-active", on);
        if (on) last = i;
      });
      if (last === current.current) return;
      current.current = last;
      steps.forEach((s, i) => s.toggleAttribute("data-current", i === last));

      const section = list.closest("section");
      if (!section) return;
      const shown = steps[Math.max(0, last)];
      section.querySelectorAll("[data-method-n]").forEach((el) => swapText(el, shown?.dataset.n ?? ""));
      section.querySelectorAll("[data-method-name]").forEach((el) => swapText(el, shown?.dataset.name ?? ""));
      section.querySelectorAll("[data-seg]").forEach((el, i) => el.toggleAttribute("data-on", i <= last));
    },
    !reduced
  );

  return (
    <ol ref={ref} className={cn("group/timeline relative", className)}>
      <span aria-hidden className="absolute bottom-6 left-[1.1875rem] top-6 w-px bg-line-strong">
        <span
          ref={fillRef}
          className="absolute inset-0 origin-top bg-brand"
          style={{ transform: reduced ? "none" : "scaleY(0)" }}
        />
        {/* Punta de la línea: un punto con halo que baja con el scroll */}
        <span ref={tipRef} className="method-tip" style={{ opacity: 0 }} />
      </span>
      {children}
    </ol>
  );
}
