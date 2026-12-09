import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils";
import { Words } from "@/components/ui/words";

/**
 * Cabecera de sección: etiqueta, titular y una entrada breve. Dos
 * disposiciones: «split» (titular a la izquierda, entrada a la derecha) y
 * «stack» (todo en columna, para secciones con contenido lateral).
 */
export function SectionHead({
  eyebrow,
  id,
  title,
  lead,
  layout = "split",
  action,
  className,
}: {
  eyebrow: string;
  id: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  layout?: "split" | "stack";
  action?: React.ReactNode;
  className?: string;
}) {
  if (layout === "stack") {
    return (
      <div className={cn("flex flex-col", className)}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={id} className="t-h2 mt-5 max-w-[30ch]" data-reveal="words">
          <Words>{title}</Words>
        </h2>
        {lead ? (
          <p className="t-lead mt-5 max-w-[46ch] text-muted" data-reveal>
            {lead}
          </p>
        ) : null}
        {action ? <div className="mt-8">{action}</div> : null}
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
      <div className="lg:col-span-7">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={id} className="t-h2 mt-5 max-w-[30ch]" data-reveal="words">
          <Words>{title}</Words>
        </h2>
      </div>
      {lead || action ? (
        <div className="flex flex-col items-start gap-6 lg:col-span-5" data-reveal>
          {lead ? <p className="t-lead max-w-[42ch] text-muted">{lead}</p> : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
