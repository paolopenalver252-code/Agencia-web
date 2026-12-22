import Link from "next/link";
import { Arrow } from "@/components/ui/arrow";
import { Words } from "@/components/ui/words";
import { STEPS } from "@/lib/content/method";
import { cn } from "@/lib/utils";

/**
 * Método: los seis pasos sobre una línea que se dibuja al llegar. Las cifras van en
 * Anton, como los datos de Enfoque; en azul, los pasos que esperan una aprobación.
 */
export function MethodOverview() {
  return (
    <section aria-labelledby="metodo-title" className="section-y">
      <div className="shell">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <h2 id="metodo-title" className="d-2 lg:col-span-6" data-reveal="words">
            <Words>Qué pasa después de escribirnos.</Words>
          </h2>
          <div className="lg:col-span-5 lg:col-start-8" data-reveal>
            <p className="t-lead max-w-[38ch] text-muted">
              Seis pasos, de la primera conversación a la entrega. Los tres marcados en azul no avanzan sin tu
              aprobación.
            </p>
            <Link href="/metodo" className="group mt-5 inline-flex items-center max-md:mt-2 max-md:min-h-12 gap-2.5 font-medium">
              <span className="link-line">El método en detalle</span>
              <Arrow className="arrow-nudge" />
            </Link>
          </div>
        </div>

        <div className="relative mt-9 md:mt-24" data-reveal>
          <span aria-hidden className="absolute inset-x-0 top-0 hidden h-px bg-line-strong lg:block" />
          <span aria-hidden className="track-line absolute inset-x-0 top-0 hidden h-px bg-ink lg:block" />
          <ol className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-6 lg:gap-x-6">
            {STEPS.map((s, i) => (
              <li key={s.n} className="grid grid-cols-[3.5rem_1fr] border-t border-line-strong py-6 max-md:items-center max-md:py-3.5 lg:block lg:border-0 lg:pb-0 lg:pt-8">
                <span
                  aria-hidden
                  className={cn("t-display block text-[2.75rem] leading-none max-md:text-[2.125rem] lg:text-[clamp(3rem,4.4vw,4.25rem)]", s.approval ? "text-brand" : "text-brand-line")}
                >
                  {i + 1}
                </span>
                <div className="max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 lg:mt-7">
                  <h3 className="d-4">{s.name}</h3>
                  <p className="t-small mt-2 max-w-[30ch] text-muted max-md:hidden">{s.receive}</p>
                  {s.approval ? <p className="t-small mt-2 font-medium text-brand max-md:mt-0">Con tu aprobación</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
