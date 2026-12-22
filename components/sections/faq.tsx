import Link from "next/link";
import { Arrow } from "@/components/ui/arrow";
import { cn } from "@/lib/utils";
import { FAQ } from "@/lib/content/services";
import { Words } from "@/components/ui/words";

/** Preguntas frecuentes con <details> nativo: accesible y sin JS. */
export function Faq({ limit }: { limit?: number }) {
  const items = limit ? FAQ.slice(0, limit) : FAQ;
  return (
    <section id="preguntas" aria-labelledby="faq-title" className="section-y scroll-mt-0">
      <div className="shell grid grid-cols-1 gap-10 max-md:gap-7 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 id="faq-title" className="d-2 max-w-[12ch]" data-reveal="words">
            <Words>Lo que se pregunta antes de empezar.</Words>
          </h2>
          <p className="t-lead mt-6 max-w-[34ch] max-md:mt-4 text-muted" data-reveal>
            Si tu duda no está aquí, escríbenos: te responde una persona.
          </p>
        </div>
        <div className="border-t border-line-strong lg:col-span-7">
          {items.map((item, i) => (
            <details key={item.q} className={cn("faq-item group border-b border-line-strong", limit && i > 3 && "max-md:hidden")} data-reveal>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left max-md:py-5">
                <span className="d-4 max-md:text-[1.125rem]">{item.q}</span>
                <svg aria-hidden viewBox="0 0 16 16" className="faq-icon mt-1.5 size-5 shrink-0" fill="none">
                  <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </summary>
              <p className="max-w-[60ch] pb-8 pr-10 max-md:pb-6 max-md:pr-4 text-ink-soft">{item.a}</p>
            </details>
          ))}
          {limit ? (
            <Link href="/servicios#preguntas" className="flex min-h-14 items-center gap-2.5 font-medium text-brand md:hidden">
              Todas las preguntas
              <Arrow />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
