import type { StaticImageData } from "next/image";
import { PageIntro, PageIndex } from "@/components/sections/page-intro";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { RevealImage } from "@/components/ui/reveal-image";
import { Words } from "@/components/ui/words";
import { SERVICES } from "@/lib/content/services";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import amar from "@/public/images/escenarios/amar-estudio-pilates.webp";
import pisos from "@/public/images/escenarios/pisos-y-casas.webp";
import sensauto from "@/public/images/escenarios/sensauto-motor.webp";

export const metadata = pageMetadata({
  title: "Servicios: diseño, desarrollo y rediseño web",
  description:
    "Diseño y desarrollo web a medida, rediseño web y soluciones complementarias: presencia en Google, reservas y formularios. Qué incluye cada servicio.",
  path: "/servicios",
});

const IMAGES: Record<string, { image: StaticImageData; alt: string }> = {
  "diseno-desarrollo-web": { image: amar, alt: "Web de Amar Estudio Pilates, una de nuestras propuestas de diseño." },
  "rediseno-web": { image: pisos, alt: "Rediseño de la web de Pisos y Casas, con el buscador de inmuebles en la portada." },
  "soluciones-complementarias": { image: sensauto, alt: "Web de Sensauto Motor, con la búsqueda de vehículos y la reserva de visita, en ordenador y móvil." },
};

export default function ServiciosPage() {
  return (
    <>
      <PageIntro
        title="Lo que puedes encargarnos."
        lead="Tres servicios que se contratan por separado o juntos, con un objetivo común: que tu empresa se presente a la altura de lo que ofrece y que contactarte resulte sencillo."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
        aside={<PageIndex label="Servicios de esta página" items={SERVICES.map((s) => ({ href: `#${s.id}`, label: s.name }))} />}
      />

      {SERVICES.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="shell scroll-mt-20 pt-14 md:pt-24">
          <RevealImage src={IMAGES[s.id].image} alt={IMAGES[s.id].alt} sizes="(min-width: 1280px) 75rem, 92vw" className="aspect-[4/3] md:aspect-[2/1]" position="38% 60%" eager={i === 0} />
          <div className="mt-7 grid grid-cols-1 gap-6 md:mt-16 md:gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <h2 id={`${s.id}-title`} className="d-2" data-reveal="words">
                  <Words>{s.name}</Words>
                </h2>
                <p className="t-lead mt-6 max-w-[34ch] text-ink-soft max-md:mt-3">{s.claim}</p>
                <Button href={PRIMARY_CTA.href} arrow className="mt-8 max-md:hidden">
                  {PRIMARY_CTA.label}
                </Button>
              </div>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className="d-4 max-w-[36ch] font-medium max-md:hidden">{s.need}</p>
              <h3 className="t-h3 mt-14 max-md:mt-2">Qué incluye</h3>
              <ul className="mt-5 border-t max-md:mt-3 border-line-strong">
                {s.includes.map((item) => (
                  <li key={item} className="t-lead border-b border-line-strong py-4 max-md:py-3 max-md:text-[1rem] max-md:leading-snug" data-reveal>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-12 grid grid-cols-1 gap-10 max-md:mt-7 sm:grid-cols-2">
                <div className="max-md:hidden">
                  <h3 className="t-h3">Para quién</h3>
                  <p className="mt-3 text-muted">{s.forWhom}</p>
                </div>
                <div>
                  <h3 className="t-h3">Cómo empezar</h3>
                  <p className="mt-3 text-muted">{s.start}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      <div className="pt-16 md:pt-24" />
      <Faq />
      <FinalCta />
    </>
  );
}
