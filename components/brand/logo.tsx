import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { cn } from "@/lib/utils";

/** `compact`: solo el símbolo, como en la cabecera (propietario, 2026-12-22). */
export function Logo({ className, compact, onClick }: { className?: string; compact?: boolean; onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Potenaris, ir al inicio"
      className={cn("group inline-flex items-center gap-2.5 text-ink max-md:-my-2.5 max-md:min-h-12 max-md:min-w-12", className)}
    >
      {/* Al pasar el cursor, las dos piezas del símbolo se separan un poco (unidades del viewBox) */}
      <Mark className={cn(compact ? "h-8 md:h-[clamp(2.625rem,3.2vw,3.25rem)]" : "h-[25px]", "[&_g,&_path]:transition-transform [&_g,&_path]:duration-700 [&_g,&_path]:ease-[var(--ease-out-expo)] group-hover:[&_.mark-top]:-translate-y-[5px] group-hover:[&_.mark-bottom]:translate-y-[5px]")} />
      {!compact && <span className="text-[1.375rem] font-semibold leading-none tracking-[-0.045em]">Potenaris</span>}
    </Link>
  );
}
