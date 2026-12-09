"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion";
import type { DitherVeilOptions } from "@/components/ui/dither-veil-engine";

/**
 * Capa de tramado sobre una foto (`<img>` hermana con `object-cover`): la foto
 * queda en reposo tramada y el cursor la revela a su alrededor.
 *
 * La foto sigue debajo y es lo único imprescindible: sin WebGL 2, con movimiento
 * reducido o si algo falla, no se añade nada. El motor y `ogl` se cargan aparte
 * (import diferido), pero en cuanto la foto se acerca a la pantalla, sin esperar
 * a que acabe su acercamiento: por petición del propietario (2026-12-04), los
 * puntos deben verse ya al entrar. Para que no se descuadre con la foto mientras
 * esta se acerca, la capa hace el mismo acercamiento (clase `dither-veil`,
 * globals.css). Con la intro de marca, todo esto ocurre detrás de ella.
 */
export function DitherVeil({ src, ...options }: { src: string } & DitherVeilOptions) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const optionsRef = useRef(options);

  useEffect(() => {
    const container = ref.current;
    if (!container || reduced) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;

    const start = async () => {
      // Comprobación previa para no llegar a descargar nada si no hay WebGL 2.
      const probe = document.createElement("canvas").getContext("webgl2");
      if (!probe) return;
      probe.getExtension("WEBGL_lose_context")?.loseContext();
      const { startDitherVeil } = await import("@/components/ui/dither-veil-engine");
      if (!cancelled) destroy = startDitherVeil(container, src, optionsRef.current);
    };

    // Cuando la foto está cerca de la pantalla (en móvil va bajo el texto): con
    // margen amplio, para que esté lista antes de verse.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start().catch(() => {});
      },
      { rootMargin: "60% 0px" }
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      destroy?.();
    };
  }, [src, reduced]);

  return <div ref={ref} aria-hidden className="dither-veil absolute inset-0" />;
}
