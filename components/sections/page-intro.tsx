import { cn } from "@/lib/utils";
import { Words } from "@/components/ui/words";

/**
 * Cabecera de las páginas interiores: el H1 a todo lo ancho y, debajo, la entrada
 * desplazada a la derecha con las acciones; a la izquierda, si se indica, un bloque
 * breve (índice, datos). Entrada en CSS (< 1 s): el texto no espera a JS.
 */
const d = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as React.CSSProperties;

export function PageIntro({
  title,
  lead,
  actions,
  aside,
  className,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bg-stage pb-12 pt-28 md:pb-24 md:pt-48", className)}>
      <div className="shell">
        <h1 className="words-load d-1 max-w-[17ch]">
          <Words>{title}</Words>
        </h1>
        {lead || actions || aside ? (
          <div className="mt-6 grid grid-cols-1 gap-8 md:mt-16 md:gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
              {lead ? (
                <p className="rise-in t-lead max-w-[46ch] text-ink-soft" style={d(180)}>
                  {lead}
                </p>
              ) : null}
              {actions ? (
                <div className="rise-in mt-7 flex flex-col gap-3 md:mt-8 xs:flex-row xs:flex-wrap xs:items-center" style={d(260)}>
                  {actions}
                </div>
              ) : null}
            </div>
            {aside ? (
              <div className="rise-in lg:col-span-4 lg:col-start-1 lg:row-start-1" style={d(320)}>
                {aside}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Índice de una página: enlaces a sus secciones. */
export function PageIndex({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-col items-start gap-1 max-md:gap-0">
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} className="t-h3 link-underline inline-flex min-h-8 items-center max-md:min-h-11">
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
