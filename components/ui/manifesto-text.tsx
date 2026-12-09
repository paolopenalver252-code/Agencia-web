"use client";

import { useRef } from "react";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";

/**
 * Texto que se ilumina palabra a palabra con el scroll. Solo se escribe una
 * variable CSS (--p) por frame; la opacidad de cada palabra la calcula el CSS
 * (.manifesto-word). Sin JS o con movimiento reducido, se lee entero.
 */
export function ManifestoText({
  text,
  className,
  ...rest
}: { text: string; className?: string } & React.HTMLAttributes<HTMLParagraphElement>) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const words = text.split(" ");

  useScrollFrame(
    ref,
    (f) => {
      // Empieza al entrar por abajo y termina cuando el bloque llega al tercio superior
      const p = Math.min(1, Math.max(0, (f.viewport * 0.9 - f.top) / (f.height + f.viewport * 0.45)));
      ref.current?.style.setProperty("--p", p.toFixed(3));
    },
    !reduced
  );

  return (
    <p ref={ref} className={className} style={{ "--n": words.length } as React.CSSProperties} {...rest}>
      {words.map((w, i) => (
        <span key={i} className="manifesto-word" style={{ "--i": i } as React.CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
