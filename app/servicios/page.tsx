import { PageIntro, PageIndex } from "@/components/sections/page-intro";
import { ServiceVisual } from "@/components/services/service-visual";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/content/services";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Words } from "@/components/ui/words";

export const metadata = pageMetadata({
  title: "Servicios: diseño, desarrollo y rediseño web",
  description:
    "Diseño y desarrollo web a medida, rediseño web y soluciones complementarias: presencia en Google, reservas y formularios. Qué incluye cada servicio.",
  path: "/servicios",
});

export default function ServiciosPage() {
  return (
    <>
      <PageIntro
        eyebrow="Servicios"
        title="Lo que puedes contratar, explicado con claridad."
        lead="Tres servicios con un objetivo común: que tu empresa se presente a la altura de lo que ofrece y que contactarte resulte sencillo. Cada propuesta se adapta a lo que de verdad necesitas."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
        aside={
          <PageIndex
            label="En esta página"
            items={SERVICES.map((s) => ({ href: `#${s.id}`, label: s.name, n: s.n }))}
          />
        }
      />

      {SERVICES.map((s, i) => {
        const flip = i % 2 === 1;
        return (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-title`}
            className={cn("section-y scroll-mt-24 border-b border-line", i % 2 === 0 ? "bg-surface" : "bg-canvas")}
          >
            <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
              <div className={cn("lg:col-span-6", flip && "lg:order-2")}>
                <p className="t-small font-semibold tabular-nums text-brand">{s.n} / 0{SERVICES.length}</p>
                <h2 id={`${s.id}-title`} className="t-subtitle-lg mt-4" data-reveal="words">
                  <Words>{s.name}</Words>
                </h2>
                <p className="t-lead mt-4 max-w-[42ch] text-ink-soft">{s.claim}</p>
                <p className="mt-4 max-w-[52ch] text-muted">{s.short}</p>

                <div
                  data-reveal="stage"
                  className="mt-10 flex items-center justify-center rounded-[var(--radius-stage)] bg-mist px-6 py-12 sm:px-12 sm:py-16"
                >
                  <ServiceVisual id={s.id} className="w-full" />
                </div>
              </div>

              <div className={cn("flex flex-col gap-5 lg:col-span-6", flip && "lg:order-1")}>
                <div className="card p-7 md:p-8" data-reveal>
                  <h3 className="t-label text-muted">Qué resuelve</h3>
                  <p className="mt-3 text-ink-soft">{s.need}</p>
                </div>
                <div className="card p-7 md:p-8" data-reveal>
                  <h3 className="t-label text-muted">Qué incluye</h3>
                  <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                    {s.includes.map((item) => (
                      <li key={item} className="t-small flex gap-3 text-ink-soft">
                        <svg aria-hidden viewBox="0 0 16 16" className="mt-[0.2rem] size-4 shrink-0 text-brand" fill="none">
                          <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card p-7 md:p-8" data-reveal>
                  <h3 className="t-label text-muted">Para quién</h3>
                  <p className="mt-3 text-ink-soft">{s.forWhom}</p>
                </div>
                <div className="rounded-[var(--radius-card)] border border-brand-line bg-brand-tint p-7 md:p-8" data-reveal>
                  <h3 className="t-label text-brand">Cómo empezar</h3>
                  <p className="mt-3 text-ink">{s.start}</p>
                  <Button href={PRIMARY_CTA.href} arrow className="mt-6">
                    {PRIMARY_CTA.label}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <Faq />
      <FinalCta />
    </>
  );
}
