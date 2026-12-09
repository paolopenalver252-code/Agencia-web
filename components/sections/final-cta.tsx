import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PRIMARY_CTA, whatsappHref } from "@/lib/site";
import { Words } from "@/components/ui/words";

const NOTES = ["Sin compromiso", "Propuesta por escrito", "Trato directo"];

/** Cierre común de las páginas: la única sección en azul corporativo. */
export function FinalCta({
  title = "Cuéntanos qué necesita tu empresa.",
  lead = "Te respondemos personalmente y, si encaja, te enviamos una propuesta por escrito con alcance, plazos e inversión.",
}: {
  title?: string;
  lead?: string;
}) {
  return (
    <section aria-labelledby="cierre-title" className="px-3 pb-3 md:px-5 md:pb-5">
      <div
        className="on-brand mx-auto max-w-[78rem] overflow-hidden rounded-[var(--radius-stage)] bg-brand text-white"
        data-reveal
      >
        <div className="grid grid-cols-1 gap-10 px-6 py-16 sm:px-10 md:py-20 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-16 lg:py-24">
          <div className="lg:col-span-7">
            <Eyebrow tone="inverse">Siguiente paso</Eyebrow>
            <h2 id="cierre-title" className="t-h2 mt-5 max-w-[26ch]" data-reveal="words">
              <Words>{title}</Words>
            </h2>
            <p className="t-lead mt-5 max-w-[46ch] text-white/80">{lead}</p>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-5 lg:items-end">
            <div className="flex w-full flex-col gap-3 xs:w-auto xs:flex-row xs:flex-wrap lg:justify-end">
              <Button href={PRIMARY_CTA.href} variant="inverse" size="lg" arrow>
                {PRIMARY_CTA.label}
              </Button>
              <Button href={whatsappHref()} external variant="inverse-outline" size="lg" arrow="external">
                WhatsApp
              </Button>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {NOTES.map((n) => (
                <li key={n} className="t-small flex items-center gap-2 text-white/80">
                  <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none">
                    <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
