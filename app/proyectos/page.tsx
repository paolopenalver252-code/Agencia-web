import Link from "next/link";
import { PageIntro } from "@/components/sections/page-intro";
import { FinalCta } from "@/components/sections/final-cta";
import { ProjectShot } from "@/components/projects/project-shot";
import { ProjectKind } from "@/components/projects/project-kind";
import { Arrow } from "@/components/ui/arrow";
import { CONCEPT_NOTE, PROJECTS } from "@/lib/content/projects";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Proyectos: cómo resolvemos la web de una empresa",
  description:
    "Casos conceptuales con marcas ficticias en fisioterapia, estética, osteopatía y asesoría: contexto, necesidad, objetivo, solución y alcance de cada web.",
  path: "/proyectos",
});

/**
 * Índice de proyectos: rejilla de dos columnas desplazada (la segunda baja
 * media altura), cada caso enlaza a su página. La maqueta comparte nombre de
 * transición con la del caso: al abrirlo, viaja a su sitio.
 */
export default function ProyectosPage() {
  return (
    <>
      <PageIntro
        eyebrow="Proyectos"
        title="Cómo resolvemos la web de una empresa."
        lead="Cada caso parte de un tipo de empresa y de un problema frecuente en su sector. Mostramos el razonamiento y las decisiones de diseño, no resultados de clientes."
        aside={
          <p className="t-small flex items-start gap-3 border-l-2 border-brand pl-5 text-ink-soft">{CONCEPT_NOTE}</p>
        }
      />

      <section aria-label="Casos" className="section-y">
        <ul className="shell grid grid-cols-1 gap-x-8 gap-y-20 md:grid-cols-2 md:gap-y-28 md:pb-40">
          {PROJECTS.map((p, i) => (
            <li key={p.slug} id={p.slug} className={cn("scroll-mt-28", i % 2 === 1 && "md:translate-y-40")}>
              <Link href={`/proyectos/${p.slug}`} className="group block">
                <div
                  data-reveal="stage"
                  className="overflow-hidden rounded-[var(--radius-stage)] bg-mist px-5 pb-7 pt-9 sm:px-9 sm:pb-10 sm:pt-12"
                >
                  <div className="stage-zoom">
                    <ProjectShot project={p} sizes="(min-width: 768px) 45vw, 92vw" className="drop-shadow-device" />
                  </div>
                </div>
                <div className="mt-7 flex items-start justify-between gap-6" data-reveal>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="t-small mr-1 font-semibold tabular-nums text-brand">0{i + 1}</span>
                      <ProjectKind project={p} />
                      <span className="tag bg-brand-tint text-brand">{p.sector}</span>
                    </div>
                    <h2 className="t-subtitle-lg mt-5">{p.brand}</h2>
                    <p className="mt-3 max-w-[44ch] text-muted">{p.summary}</p>
                  </div>
                  <span
                    aria-hidden
                    className="mt-1 flex size-12 shrink-0 items-center justify-center rounded-full border border-line-strong text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white"
                  >
                    <Arrow className="arrow-nudge" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-28 md:pt-40">
        <FinalCta title="¿Cómo sería la web de tu empresa?" />
      </div>
    </>
  );
}
