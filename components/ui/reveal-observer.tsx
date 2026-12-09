"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Un único IntersectionObserver para todo el sitio.
 *
 * El HTML llega visible. Al montarse, los elementos `[data-reveal]` que
 * ya están en pantalla se marcan como revelados sin animación (nada
 * parpadea), se activa `html.reveal-ready` y solo los que quedan por
 * debajo del pliegue se ocultan y aparecen al entrar. Si este código no
 * llega a ejecutarse, el contenido sigue siendo visible.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const pending = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")
    );

    // Se mide primero la sección que contiene cada elemento: si está por
    // debajo del pliegue, sus elementos también, y no hace falta medirlos.
    // Así no se fuerza la maquetación de las secciones con content-visibility
    // que el navegador aún no ha pintado.
    const viewport = window.innerHeight;
    const fold = viewport * 0.94;
    const sectionBelow = new Map<Element, boolean>();
    const below: HTMLElement[] = [];
    for (const el of pending) {
      const box = el.closest("section, footer");
      if (box) {
        if (!sectionBelow.has(box)) sectionBelow.set(box, box.getBoundingClientRect().top >= fold);
        if (sectionBelow.get(box)) {
          below.push(el);
          continue;
        }
      }
      if (el.getBoundingClientRect().top < fold) el.setAttribute("data-revealed", "");
      else below.push(el);
    }

    if (!("IntersectionObserver" in window)) {
      below.forEach((el) => el.setAttribute("data-revealed", ""));
      return;
    }

    document.documentElement.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 }
    );

    below.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
