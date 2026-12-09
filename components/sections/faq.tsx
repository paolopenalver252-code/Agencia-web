import { SectionHead } from "@/components/sections/section-head";
import { FAQ } from "@/lib/content/services";

/** Preguntas frecuentes con <details> nativo: accesible y sin JS. */
export function Faq({ limit }: { limit?: number }) {
  const items = limit ? FAQ.slice(0, limit) : FAQ;
  return (
    <section aria-labelledby="faq-title" className="section-y border-t border-line">
      <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <SectionHead
          layout="stack"
          eyebrow="Preguntas frecuentes"
          id="faq-title"
          title="Lo que suele preguntarse antes de empezar."
          lead="Si tu duda no está aquí, escríbenos: te responde una persona, no un sistema automático."
          className="lg:col-span-5"
        />
        <div className="flex flex-col border-t border-line-strong lg:col-span-7">
          {items.map((item) => (
            <details key={item.q} className="faq-item group border-b border-line-strong" data-reveal>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left md:py-7">
                <span className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] transition-colors group-hover:text-brand md:text-[1.25rem]">{item.q}</span>
                <span
                  aria-hidden
                  className="faq-icon flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-brand transition-colors group-hover:border-brand group-open:border-brand group-open:bg-brand group-open:text-white"
                >
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className="max-w-[60ch] pb-7 pr-12 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
