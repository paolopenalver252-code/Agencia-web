import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils";
import { Words } from "@/components/ui/words";

/**
 * Cabecera de las páginas interiores: etiqueta, H1, entrada y, si se
 * indica, acciones y un bloque lateral (índice de la página, datos de
 * contacto…). Entrada breve en CSS (rise-in, < 1 s): el texto no espera a JS.
 */
const d = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as React.CSSProperties;

export function PageIntro({
  eyebrow,
  title,
  lead,
  actions,
  aside,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-b border-line pb-14 pt-32 md:pb-20 md:pt-40", className)}>
      <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-9"}>
          <Eyebrow className="rise-in">{eyebrow}</Eyebrow>
          <h1 className="words-load t-h1 mt-6 max-w-[26ch]">
            <Words>{title}</Words>
          </h1>
          {lead ? (
            <p className="rise-in t-lead mt-6 max-w-[52ch] text-muted" style={d(160)}>
              {lead}
            </p>
          ) : null}
          {actions ? (
            <div className="rise-in mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap" style={d(240)}>
              {actions}
            </div>
          ) : null}
        </div>
        {aside ? (
          <div className="rise-in lg:col-span-4 lg:col-start-9 lg:self-end" style={d(300)}>
            {aside}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Índice de una página: enlaces a sus secciones, en una tarjeta. */
export function PageIndex({ label, items }: { label: string; items: { href: string; label: string; n?: string }[] }) {
  return (
    <nav aria-label={label} className="card p-2">
      <p className="t-label px-4 pb-2 pt-3 text-muted">{label}</p>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="group flex items-center justify-between gap-4 rounded-xl px-4 py-3 transition-colors duration-200 hover:bg-canvas"
            >
              <span className="flex items-baseline gap-3">
                {item.n ? <span className="t-xs tabular-nums text-muted">{item.n}</span> : null}
                <span className="font-medium">{item.label}</span>
              </span>
              <svg aria-hidden viewBox="0 0 16 16" fill="none" className="arrow-nudge size-4 rotate-90 text-brand">
                <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
