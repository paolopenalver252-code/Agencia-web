import { PageIntro } from "@/components/sections/page-intro";
import { SectionHead } from "@/components/sections/section-head";
import { FinalCta } from "@/components/sections/final-cta";
import { ApprovalTag } from "@/components/home/method-timeline";
import { Button } from "@/components/ui/button";
import { AFTER_LAUNCH, REASONS, STEPS } from "@/lib/content/method";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import { Words } from "@/components/ui/words";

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
  const approvals = STEPS.filter((s) => s.approval).length;
  return (
    <>
      <PageIntro
        eyebrow="Método"
        title="Un proceso que puedes seguir paso a paso."
        lead="Seis pasos con un objetivo concreto cada uno. En todo momento sabes qué estamos haciendo, qué vas a recibir y qué necesitamos de ti."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
        aside={
          <div className="card p-7">
            <p className="t-display text-[3.25rem] leading-none text-brand">
              {approvals}/{STEPS.length}
            </p>
            <p className="mt-3 text-ink-soft">
              pasos necesitan tu visto bueno. Nada avanza sin tu aprobación, y la propuesta llega por escrito antes de
              empezar.
            </p>
          </div>
        }
      />

      <section aria-label="Pasos del proyecto" className="section-y">
        <div className="shell">
          <ol className="flex flex-col gap-5">
            {STEPS.map((s) => (
              <li key={s.n} data-reveal className="card grid grid-cols-1 gap-6 p-7 md:p-10 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <span className="flex size-11 items-center justify-center rounded-full border border-brand-line text-[0.875rem] font-semibold tabular-nums text-brand">
                    {s.n}
                  </span>
                  <h2 className="t-subtitle-lg mt-6" data-reveal="words">
                    <Words>{s.name}</Words>
                  </h2>
                  {s.approval ? (
                    <div className="mt-4">
                      <ApprovalTag />
                    </div>
                  ) : null}
                </div>
                <div className="lg:col-span-8">
                  <p className="t-lead text-ink-soft">{s.text}</p>
                  <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-2">
                    <div>
                      <dt className="t-label text-muted">Recibes</dt>
                      <dd className="mt-2 text-ink">{s.receive}</dd>
                    </div>
                    <div>
                      <dt className="t-label text-muted">Necesitamos de ti</dt>
                      <dd className="mt-2 text-ink">{s.you}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
          <p className="t-small mt-8 max-w-[70ch] text-muted">
            <span className="font-semibold text-ink">Después de la entrega.</span> {AFTER_LAUNCH}
          </p>
        </div>
      </section>

      <section aria-labelledby="aportar-title" className="section-y border-t border-line bg-surface">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionHead
            layout="stack"
            eyebrow="Antes de empezar"
            id="aportar-title"
            title="Qué necesitas aportar."
            lead="Poco, y en el momento adecuado. Si falta algo, como los textos, lo preparamos contigo."
            className="lg:col-span-5"
          />
          <ul className="flex flex-col lg:col-span-6 lg:col-start-7">
            {BRING.map((b) => (
              <li key={b} data-reveal className="flex items-center gap-4 border-b border-line py-5 first:border-t">
                <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
                    <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="t-h4 font-medium">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="principios-title" className="section-y border-t border-line">
        <div className="shell">
          <SectionHead eyebrow="Principios" id="principios-title" title="Cómo trabajamos contigo." />
          <ul className="mt-12 grid grid-cols-1 gap-x-10 md:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r) => (
              <li key={r.title} data-reveal className="border-t border-line py-8">
                <h3 className="t-h4">{r.title}</h3>
                <p className="mt-2 max-w-[38ch] text-muted">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
