import { cn } from "@/lib/utils";

/**
 * Ilustración de interfaz para cada servicio, en HTML/CSS: nítida a
 * cualquier tamaño y sin peso de descarga. Decorativa (aria-hidden): el
 * servicio se explica en el texto que la acompaña.
 * `tone="dark"` ajusta los rótulos que quedan sobre el fondo (consola de
 * servicios de la portada); las piezas de interfaz son blancas en los dos casos.
 */
type Tone = "light" | "dark";

function Chrome({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-white shadow-[var(--shadow-card)] ring-1 ring-ink/6", className)}>
      <div className="flex h-6 items-center gap-1 border-b border-line px-2.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 rounded-full bg-line-strong" />
        ))}
      </div>
      {children}
    </div>
  );
}

const bar = "rounded-full bg-mist";

function NewSite() {
  return (
    <div className="relative mx-auto w-full max-w-[30rem]">
      <Chrome>
        <div className="grid grid-cols-[1.3fr_1fr] gap-4 p-5">
          <div className="flex flex-col gap-2">
            <span className={cn(bar, "h-1.5 w-12 bg-brand/30")} />
            <span className="h-3 w-[90%] rounded bg-ink/85" />
            <span className="h-3 w-[70%] rounded bg-ink/85" />
            <span className={cn(bar, "mt-1 h-1.5 w-[85%]")} />
            <span className={cn(bar, "h-1.5 w-[60%]")} />
            <span className="mt-2 h-5 w-24 rounded-full bg-brand" />
          </div>
          <div className="rounded-lg bg-brand-tint" />
        </div>
        <div className="grid grid-cols-3 gap-2 px-5 pb-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-1.5 rounded-lg border border-line p-2.5">
              <span className="size-3 rounded bg-brand/20" />
              <span className={cn(bar, "h-1.5 w-[80%]")} />
              <span className={cn(bar, "h-1.5 w-[55%]")} />
            </div>
          ))}
        </div>
      </Chrome>
      {/* Versión móvil del mismo diseño */}
      <div className="absolute -bottom-4 -right-2 w-[26%] overflow-hidden rounded-2xl bg-ink p-1 shadow-[var(--shadow-device)] ring-1 ring-white/10 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-3 sm:-right-5">
        <div className="flex aspect-[9/17] flex-col gap-1.5 rounded-[0.8rem] bg-white p-2.5">
          <span className="h-2 w-[85%] rounded bg-ink/85" />
          <span className="h-2 w-[60%] rounded bg-ink/85" />
          <span className={cn(bar, "mt-1 h-1 w-[80%]")} />
          <span className="mt-auto h-3.5 w-full rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
}

function Redesign({ tone }: { tone: Tone }) {
  return (
    <div className="relative mx-auto grid w-full max-w-[30rem] grid-cols-2 items-end gap-3">
      <div className="flex flex-col gap-2">
        <span className={cn("t-xs text-center font-medium", tone === "dark" ? "text-white/55" : "text-muted")}>Antes</span>
        <Chrome className="opacity-70 grayscale">
          <div className="flex flex-col gap-1.5 p-3">
            <span className="h-8 rounded bg-mist-strong" />
            <span className="h-1.5 w-full rounded-full bg-mist-strong" />
            <span className="h-1.5 w-full rounded-full bg-mist-strong" />
            <span className="h-1.5 w-[90%] rounded-full bg-mist-strong" />
            <span className="h-1.5 w-full rounded-full bg-mist-strong" />
            <span className="h-1.5 w-[70%] rounded-full bg-mist-strong" />
            <span className="mt-1 h-1.5 w-10 rounded-full bg-mist-strong" />
          </div>
        </Chrome>
      </div>
      <div className="flex flex-col gap-2">
        <span className={cn("t-xs text-center font-medium", tone === "dark" ? "text-[#9cc0ff]" : "text-brand")}>Después</span>
        <Chrome className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2">
          <div className="flex flex-col gap-1.5 p-3">
            <span className="h-2 w-[85%] rounded bg-ink/85" />
            <span className="h-2 w-[60%] rounded bg-ink/85" />
            <span className={cn(bar, "mt-0.5 h-1.5 w-[80%]")} />
            <span className="mt-1 h-4 w-16 rounded-full bg-brand" />
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <span className="h-8 rounded-md bg-brand-tint" />
              <span className="h-8 rounded-md bg-brand-tint" />
            </div>
          </div>
        </Chrome>
      </div>
    </div>
  );
}

function Complements() {
  return (
    <div className="relative mx-auto grid w-full max-w-[34rem] grid-cols-1 gap-3 sm:grid-cols-[1.05fr_1fr]">
      {/* Ficha de empresa */}
      <div className="card flex flex-col gap-2.5 p-4 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-[0.6875rem] font-semibold text-white">
            TU
          </span>
          <span className="flex flex-col gap-1">
            <span className="h-2 w-24 rounded bg-ink/85" />
            <span className={cn(bar, "h-1.5 w-16")} />
          </span>
        </div>
        <div className="flex gap-1.5">
          {["Web", "Llamar", "Cómo llegar"].map((b) => (
            <span key={b} className="rounded-full border border-line-strong px-2 py-0.5 text-[0.625rem] font-medium text-brand">
              {b}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
          <span className="flex justify-between text-[0.625rem] text-muted">
            <span>Horario</span>
            <span className="font-medium text-success">Abierto</span>
          </span>
          <span className={cn(bar, "h-1.5 w-[80%]")} />
        </div>
      </div>
      {/* Reserva y confirmación */}
      <div className="flex flex-col gap-3">
        <div className="card p-4">
          <span className="text-[0.625rem] font-medium text-muted">Elige una hora</span>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {["09:30", "11:00", "12:30", "16:00", "17:30", "19:00"].map((h, i) => (
              <span
                key={h}
                className={cn(
                  "rounded-md py-1 text-center text-[0.625rem] font-medium",
                  i === 2 ? "bg-brand text-white" : "bg-canvas text-ink-soft"
                )}
              >
                {h}
              </span>
            ))}
          </div>
        </div>
        <div className="card flex items-center gap-2.5 p-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-tint text-success">
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
              <path d="m4 8.2 2.6 2.5L12 5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-[0.625rem] font-medium text-ink">Solicitud recibida</span>
            <span className={cn(bar, "h-1.5 w-20")} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function ServiceVisual({ id, className, tone = "light" }: { id: string; className?: string; tone?: Tone }) {
  return (
    <div aria-hidden className={cn("select-none", className)}>
      {id === "diseno-desarrollo-web" ? <NewSite /> : id === "rediseno-web" ? <Redesign tone={tone} /> : <Complements />}
    </div>
  );
}
