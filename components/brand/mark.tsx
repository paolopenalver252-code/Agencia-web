import { useId } from "react";
import MARK from "@/lib/brand-mark.json";
import { cn } from "@/lib/utils";

/**
 * Símbolo de Potenaris (2026-12-05): el logotipo que aportó el propietario,
 * vectorizado a partir de su imagen (geometría en `lib/brand-mark.json`,
 * generada: no retocar a mano). Dos piezas en isométrico con sus colores
 * exactos (`MARK.colors`): los mismos en todas partes, también sobre fondos
 * oscuros, por petición del propietario; donde no se verían (la intro era
 * oscura), cambia el fondo, no el símbolo. El labio que une las dos piezas se
 * oscurece hasta fundirse con la superior, como en el original.
 *
 * Las clases `mark-top` y `mark-bottom` permiten mover cada pieza (la intro y
 * el gesto del logotipo al pasar el cursor).
 */
export function Mark({ className }: { className?: string }) {
  const fade = `mark-fade-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${MARK.width} ${MARK.height}`}
      fill="none"
      className={cn("h-6 w-auto shrink-0 overflow-visible", className)}
    >
      <defs>
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1={MARK.lipFade[0]} x2={MARK.lipFade[1]} y1="0" y2="0">
          <stop offset="0" stopColor={MARK.colors.top} stopOpacity="0" />
          <stop offset="1" stopColor={MARK.colors.top} />
        </linearGradient>
      </defs>
      <g className="mark-bottom">
        <path fill={MARK.colors.bottom} d={MARK.navy} />
        <path fill={`url(#${fade})`} d={MARK.lip} />
      </g>
      <path className="mark-top" fill={MARK.colors.top} d={MARK.black} />
    </svg>
  );
}
