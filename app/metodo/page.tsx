import { PageIntro } from "@/components/sections/page-intro";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { RevealImage } from "@/components/ui/reveal-image";
import { Words } from "@/components/ui/words";
import { AFTER_LAUNCH, STEPS } from "@/lib/content/method";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import { cn } from "@/lib/utils";
import boceto from "@/public/images/compromisos/diseno.webp";

export const metadata = pageMetadata({
  title: "Método: del análisis a la entrega",
  description:
    "Cómo trabajamos: análisis, propuesta por escrito, diseño, desarrollo, revisión y entrega. Qué recibes, qué necesitamos de ti y qué pasos requieren tu aprobación.",
  path: "/metodo",
});

const BRING = [
  "Una conversación sobre tu empresa y tus clientes",
  "Tu logotipo y la identidad que ya tengas",
  "Fotos propias, si las hay",
  "Los textos o datos que solo tú conoces",
  "Revisiones en las fechas acordadas",
];

export default function MetodoPage() {
  return (
    <>
      <PageIntro
        title="Seis pasos, y en tres decides tú."
        lead="En todo momento sabes qué estamos haciendo, qué vas a recibir y qué necesitamos de ti. Los pasos marcados en azul no avanzan sin tu aprobación."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
      />

      <section aria-label="Pasos del proyecto" className="shell pb-14 pt-6 md:py-24">
        <ol>
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              data-reveal
              className="grid grid-cols-1 gap-4 border-b border-line-strong py-8 md:gap-6 md:py-14 lg:grid-cols-12 lg:gap-10"
            >
              <div className="flex items-start gap-4 md:gap-6 lg:col-span-5 lg:gap-10">
                <span aria-hidden className={cn("t-display w-10 text-[3.5rem] leading-none max-md:w-9 max-md:text-[2.75rem] lg:text-[4.5rem]", s.approval ? "text-brand" : "text-brand-line")}>
                  {i + 1}
                </span>
                <div>
                  <h2 className="d-2">{s.name}</h2>
                  {s.approval ? <p className="mt-2 font-medium text-brand">Con tu aprobación</p> : null}
                </div>
              </div>
              <div className="lg:col-span-7">
                <p className="t-lead max-w-[56ch] max-md:text-[1rem]">{s.text}</p>
                <dl className="mt-8 grid grid-cols-1 gap-8 max-md:mt-4 sm:grid-cols-2">
                  <div>
                    <dt className="t-h4">Recibes</dt>
                    <dd className="mt-2 max-w-[34ch] text-muted max-md:mt-0.5">{s.receive}</dd>
                  </div>
                  <div className="max-md:hidden">
                    <dt className="t-h4">Necesitamos de ti</dt>
                    <dd className="mt-2 max-w-[34ch] text-muted">{s.you}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-1 gap-4 pt-10 lg:grid-cols-12 lg:gap-10">
          <h2 className="d-4 lg:col-span-5">Después de la entrega</h2>
          <p className="max-w-[56ch] text-muted lg:col-span-7">{AFTER_LAUNCH}</p>
        </div>
      </section>

      <section aria-labelledby="aportar-title" className="section-y bg-surface">
        <div className="shell grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-6">
            <h2 id="aportar-title" className="d-2 max-w-[12ch]" data-reveal="words">
              <Words>Qué necesitas aportar.</Words>
            </h2>
            <p className="t-lead mt-6 max-w-[36ch] text-ink-soft" data-reveal>
              Poco, y en el momento adecuado. Si falta algo, como los textos, lo preparamos contigo.
            </p>
            <ul className="mt-10 border-t border-line-strong max-md:mt-7">
              {BRING.map((b) => (
                <li key={b} data-reveal className="t-lead border-b border-line-strong py-4 max-md:py-3 max-md:text-[1rem]">
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <RevealImage src={boceto} alt="Boceto a mano de las pantallas de una web en una libreta." sizes="(min-width: 1024px) 40vw, 92vw" className="aspect-[4/3] md:aspect-[4/5] lg:col-span-5 lg:col-start-8" position="60% 40%" />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
