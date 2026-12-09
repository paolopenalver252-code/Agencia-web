import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { cn } from "@/lib/utils";

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Potenaris, ir al inicio"
      className={cn("group inline-flex items-center gap-2.5 text-ink", className)}
    >
      {/* Al pasar el cursor, las dos piezas del símbolo se separan un poco (unidades del viewBox) */}
      <Mark className="h-[25px] [&_g,&_path]:transition-transform [&_g,&_path]:duration-700 [&_g,&_path]:ease-[var(--ease-out-expo)] group-hover:[&_.mark-top]:-translate-y-[5px] group-hover:[&_.mark-bottom]:translate-y-[5px]" />
      <span className="text-[1.25rem] font-semibold leading-none tracking-[-0.04em]">
        Potenaris
      </span>
    </Link>
  );
}
