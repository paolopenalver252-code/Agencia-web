import { cn } from "@/lib/utils";

/**
 * Etiqueta superior de sección: un punto azul y el nombre de la sección.
 * La misma en toda la web para que el recorrido se lea de un vistazo.
 */
export function Eyebrow({
  children,
  tone = "brand",
  className,
}: {
  children: React.ReactNode;
  tone?: "brand" | "inverse" | "ink";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "t-label inline-flex items-center gap-2.5",
        tone === "brand" ? "text-brand" : tone === "ink" ? "text-black" : "text-white/80",
        className
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", tone === "brand" ? "bg-brand" : tone === "ink" ? "bg-black" : "bg-white")}
      />
      {children}
    </p>
  );
}
