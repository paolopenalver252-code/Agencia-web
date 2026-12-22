import type { StaticImageData } from "next/image";
import { PageIntro, PageIndex } from "@/components/sections/page-intro";
import { FinalCta } from "@/components/sections/final-cta";
import { RevealImage } from "@/components/ui/reveal-image";
import { Arrow } from "@/components/ui/arrow";
import { Words } from "@/components/ui/words";
import { ProjectView } from "@/components/analytics/project-view";
import { DEMOS, DEMOS_NOTE } from "@/lib/content/demos";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import sensautoA from "@/public/images/escenarios/sensauto-motor.webp";
import sensautoB from "@/public/images/proyectos/sensauto-motor-detalle.webp";
import sensautoC from "@/public/images/proyectos/sensauto-motor-movil.webp";
import atomA from "@/public/images/escenarios/atom-sport.webp";
import atomB from "@/public/images/proyectos/atom-sport-detalle.webp";
import atomC from "@/public/images/proyectos/atom-sport-movil.webp";
import pisosA from "@/public/images/escenarios/pisos-y-casas.webp";
import pisosB from "@/public/images/proyectos/pisos-y-casas-detalle.webp";
import pisosC from "@/public/images/proyectos/pisos-y-casas-movil.webp";
import amarA from "@/public/images/escenarios/amar-estudio-pilates.webp";
import amarB from "@/public/images/proyectos/amar-estudio-pilates-detalle.webp";
import amarC from "@/public/images/proyectos/amar-estudio-pilates-movil.webp";

export const metadata = pageMetadata({
  title: "Proyectos: webs que hemos diseñado y desarrollado",
  description:
    "Trabajos de Potenaris: demos y propuestas de rediseño para un concesionario, un gimnasio, una inmobiliaria y un estudio de pilates, con su objetivo y su alcance.",
  path: "/proyectos",
});

const IMAGES: Record<string, [StaticImageData, StaticImageData, StaticImageData]> = {
  "sensauto-motor": [sensautoA, sensautoB, sensautoC],
  "atom-sport": [atomA, atomB, atomC],
  "pisos-y-casas": [pisosA, pisosB, pisosC],
  "amar-estudio-pilates": [amarA, amarB, amarC],
};

/** Proyectos: cada uno, con su portada a todo lo ancho, el encargo y dos pantallas más. */
export default function ProyectosPage() {
  return (
    <>
      <PageIntro
        title="Webs que hemos diseñado y programado."
        lead={DEMOS_NOTE}
        aside={<PageIndex label="Proyectos de esta página" items={DEMOS.map((d) => ({ href: `#${d.slug}`, label: d.name }))} />}
      />

      {DEMOS.map((d, i) => {
        const [scene, detail, phone] = IMAGES[d.slug];
        const flip = i % 2 === 1;
        return (
          <article key={d.slug} id={d.slug} aria-labelledby={`${d.slug}-title`} className="shell scroll-mt-20 pt-16 md:pt-24">
            <ProjectView project={d.slug} kind="demo" />
            <RevealImage src={scene} alt={d.alt} sizes="(min-width: 1280px) 75rem, 92vw" className="aspect-[4/3] md:aspect-[16/9]" position="48% 60%" eager={i === 0} />

            <div className="mt-8 grid grid-cols-1 gap-8 md:mt-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <h2 id={`${d.slug}-title`} className="d-2" data-reveal="words">
                  <Words>{d.name}</Words>
                </h2>
                <p className="t-lead mt-4 text-muted">
                  {d.sector}, {d.place}. {d.kind}.
                </p>
                <p className="mt-6">
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2.5 font-medium">
                      <span className="link-line">
                        Ver la web en vivo<span className="sr-only">: {d.name} (se abre en una pestaña nueva)</span>
                      </span>
                      <Arrow direction="up-right" />
                    </a>
                  ) : (
                    <span className="text-muted">Aún no está publicada</span>
                  )}
                </p>
              </div>
              <div className="lg:col-span-5 lg:col-start-8" data-reveal>
                <p className="t-lead">{d.objective}</p>
                <p className="mt-5 text-muted">{d.summary}</p>
                <ul className="mt-8 grid grid-cols-1 border-t border-line-strong sm:grid-cols-2 sm:gap-x-8">
                  {d.deliverables.map((x) => (
                    <li key={x} className="border-b border-line-strong py-3">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-12 items-start gap-4 md:mt-20 md:gap-10">
              <RevealImage
                src={detail}
                alt={d.altDetail}
                sizes="(min-width: 1024px) 62vw, 62vw"
                className={cn("col-span-8 aspect-[16/10]", flip && "order-2 md:col-start-5")}
              />
              <RevealImage
                src={phone}
                alt={`La web de ${d.name} en el móvil.`}
                sizes="(min-width: 1024px) 24vw, 32vw"
                className={cn("col-span-4 aspect-[39/76] md:col-span-3", flip ? "order-1 md:row-start-1 md:mt-24" : "md:col-start-10 md:mt-24")}
                delay={120}
              />
            </div>
          </article>
        );
      })}

      <div className="pb-24 md:pb-36" />
      <FinalCta title="¿Cómo sería la web de tu empresa?" />
    </>
  );
}
