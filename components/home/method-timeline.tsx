import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";
import { STEPS } from "@/lib/content/method";
import { PRIMARY_CTA } from "@/lib/site";
import { cn } from "@/lib/utils";
import { TimelineProgress } from "@/components/home/timeline-progress";
import { Words } from "@/components/ui/words";

/** Rótulo de los pasos que necesitan el visto bueno del cliente. */
export function ApprovalTag() {
  return (
    <span className="tag bg-success-tint text-success">
      <svg aria-hidden viewBox="0 0 16 16" className="size-3" fill="none">
        <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Tu aprobación
    </span>
  );
}

/**
 * Método en la portada: qué pasa después de escribirnos. La columna
 * izquierda queda fija en escritorio mientras se recorren los pasos y lleva
 * un indicador en vivo: el paso por el que va la lectura y los seis tramos
 * del recorrido. En la lista, el paso actual se destaca sobre una superficie
 * blanca y la punta de la línea baja con el scroll (TimelineProgress).
 */
export function MethodTimeline() {
  const approvals = STEPS.filter((s) => s.approval).length;
  const total = String(STEPS.length).padStart(2, "0");
  return (
    <section aria-labelledby="metodo-title" className="group/method section-y border-t border-line">
      <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Método</Eyebrow>
            <h2 id="metodo-title" className="t-h2 mt-5 max-w-[24ch]" data-reveal="words">
              <Words>Qué pasa después de escribirnos.</Words>
            </h2>
            <p className="t-lead mt-5 max-w-[40ch] text-muted" data-reveal>
              Seis pasos, con lo que recibes en cada uno. Sin semanas de silencio ni sorpresas al final.
            </p>

            <div className="mt-10 border-t border-line pt-7" data-reveal>
              {/* Indicador en vivo (escritorio, con el recorrido activo) */}
              <div aria-hidden className="hidden group-data-[live]/method:lg:block">
                <div className="flex items-end gap-5">
                  <span className="t-display flex items-baseline text-[4.5rem] leading-[0.82] text-brand tabular-nums">
                    <span data-method-n>{STEPS[0].n}</span>
                    <span className="ml-2 text-[1.5rem] leading-none text-brand/35">/ {total}</span>
                  </span>
                  <span className="pb-0.5">
                    <span className="t-label block text-muted">Paso actual</span>
                    <span className="t-subtitle mt-1 block" data-method-name>
                      {STEPS[0].name}
                    </span>
                  </span>
                </div>
                <div className="mt-6 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
                  {STEPS.map((s) => (
                    <span key={s.n} data-seg className="method-seg">
                      <span className="method-seg-fill" />
                      {s.approval ? <span className="method-seg-mark" /> : null}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-5 group-data-[live]/method:lg:mt-6">
                <span className="t-display text-[2.5rem] leading-none text-brand group-data-[live]/method:lg:hidden">
                  {approvals}/{STEPS.length}
                </span>
                <p className="t-small text-ink-soft">
                  <span className="hidden group-data-[live]/method:lg:inline">
                    <span aria-hidden className="mr-2 inline-block size-2 translate-y-[-1px] rounded-full bg-success" />
                    {approvals} de {STEPS.length}{" "}
                  </span>
                  pasos necesitan tu visto bueno. Nada avanza sin tu aprobación.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap" data-reveal>
              <Button href={PRIMARY_CTA.href} arrow>
                {PRIMARY_CTA.label}
              </Button>
              <Button href="/metodo" variant="secondary">
                El método en detalle
              </Button>
            </div>
          </div>
        </div>

        <TimelineProgress className="lg:col-span-7">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              data-reveal
              data-step
              data-n={s.n}
              data-name={s.name}
              className={cn("group/step relative grid grid-cols-[2.375rem_1fr] gap-5 md:gap-8", i > 0 && "mt-2")}
            >
              {/* El número se rellena de azul cuando la línea lo alcanza; el del paso actual late */}
              <span className="method-node relative z-10 mt-7 flex size-[2.375rem] items-center justify-center rounded-full border border-brand-line bg-surface text-[0.8125rem] font-semibold tabular-nums text-brand transition-colors duration-500 group-data-[active]/step:border-brand group-data-[active]/step:bg-brand group-data-[active]/step:text-white">
                {s.n}
              </span>
              <div className="method-body relative border-b border-line py-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="t-subtitle">{s.name}</h3>
                  {s.approval ? <ApprovalTag /> : null}
                </div>
                <p className="mt-3 text-muted">{s.text}</p>
                <div className="mt-5 flex items-start gap-3">
                  <span
                    aria-hidden
                    className="mt-px flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-tint text-brand transition-colors duration-500 group-data-[current]/step:bg-brand group-data-[current]/step:text-white"
                  >
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 2.5v7M5 6.8l3 3 3-3M3 12.5h10" />
                    </svg>
                  </span>
                  <p className="t-small text-ink-soft">
                    <span className="font-semibold text-ink">Recibes:</span> {s.receive}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </TimelineProgress>
      </div>
    </section>
  );
}
