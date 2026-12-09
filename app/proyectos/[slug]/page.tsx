import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/sections/final-cta";
import { ProjectShot } from "@/components/projects/project-shot";
import { ProjectKind } from "@/components/projects/project-kind";
import { Arrow } from "@/components/ui/arrow";
import { Words } from "@/components/ui/words";
import { PROJECTS, RESULT_NOTE } from "@/lib/content/projects";
import { ProjectView } from "@/components/analytics/project-view";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.brand}: proyecto conceptual de ${p.sector.toLowerCase()}`,
    description: `${p.summary} Caso conceptual con marca ficticia: contexto, necesidad, decisiones de diseño y alcance.`,
    path: `/proyectos/${p.slug}`,
  });
}

/** Fila del caso: etiqueta a la izquierda, contenido a la derecha. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-line py-10 md:py-14 lg:grid-cols-12 lg:gap-10" data-reveal>
      <h2 className="t-label pt-1.5 text-muted lg:col-span-3">{label}</h2>
      <div className="lg:col-span-8 lg:col-start-5">{children}</div>
    </div>
  );
}

/**
 * Caso de proyecto. Cabecera, la maqueta a gran tamaño (llega desde la lista
 * con la transición compartida) y el razonamiento en filas: contexto,
 * necesidad, objetivo, decisiones, solución y alcance. Al final, el
 * siguiente caso.
 */
export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const d = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as React.CSSProperties;

  return (
    <>
      <ProjectView project={p.slug} kind={p.kind} />
      <article aria-labelledby="caso-title">
        <header className="pb-12 pt-32 md:pb-16 md:pt-40">
          <div className="shell">
            <Link href="/proyectos" className="group rise-in inline-flex items-center gap-2 t-small font-medium text-muted hover:text-ink">
              <Arrow className="arrow-nudge rotate-180" />
              <span className="link-underline">Todos los proyectos</span>
            </Link>
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
              <div className="lg:col-span-8">
                <div className="rise-in flex flex-wrap items-center gap-2" style={d(40)}>
                  <ProjectKind project={p} />
                  <span className="tag bg-brand-tint text-brand">{p.sector}</span>
                </div>
                <h1 id="caso-title" className="words-load t-hero mt-6">
                  <Words>{p.brand}</Words>
                </h1>
              </div>
              <p className="rise-in t-lead text-muted lg:col-span-4" style={d(260)}>
                {p.summary}
              </p>
            </div>
          </div>
        </header>

        <div className="shell">
          <div className="rounded-[var(--radius-stage)] bg-mist px-4 pb-8 pt-10 sm:px-12 sm:pb-14 sm:pt-16 lg:px-24 lg:pb-20 lg:pt-24">
            <ProjectShot project={p} preload sizes="(min-width: 1280px) 68rem, 92vw" className="drop-shadow-device mx-auto max-w-[68rem]" />
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-4 md:py-16">
            {[
              ["Tipo", "Proyecto conceptual"],
              ["Sector", p.sector],
              ["Marca", "Ficticia"],
              ["Entregables", `${p.deliverables.length} piezas`],
            ].map(([k, v]) => (
              <div key={k} data-reveal>
                <dt className="t-label text-muted">{k}</dt>
                <dd className="mt-2 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="pb-8">
            <Row label="Contexto">
              <p className="t-lead text-ink-soft">{p.context}</p>
            </Row>
            <Row label="Necesidad">
              <p className="t-lead text-ink-soft">{p.problem}</p>
            </Row>
            <Row label="Objetivo">
              <p className="t-statement text-[clamp(1.625rem,1.3rem+1.4vw,2.5rem)]">
                {p.objective}
              </p>
            </Row>
            <Row label="Decisiones de diseño">
              <ol className="flex flex-col">
                {p.decisions.map((dec, i) => (
                  <li key={dec} className="flex gap-6 border-b border-line py-6 first:pt-0 last:border-0 last:pb-0">
                    <span className="t-display w-10 shrink-0 text-[1.875rem] leading-none text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-ink-soft">{dec}</p>
                  </li>
                ))}
              </ol>
            </Row>
            <Row label="Solución">
              <p className="t-lead text-ink-soft">{p.solution}</p>
            </Row>
            <Row label="Alcance">
              <ul className="flex flex-wrap gap-2">
                {p.deliverables.map((x) => (
                  <li key={x} className="tag border border-line-strong bg-surface text-ink-soft">
                    {x}
                  </li>
                ))}
              </ul>
            </Row>
            <Row label="Resultado">
              <p className="text-muted">{RESULT_NOTE}</p>
            </Row>
          </div>
        </div>
      </article>

      {/* Siguiente caso: el titular es el enlace */}
      <nav aria-label="Siguiente caso" className="border-t border-line bg-surface">
        <Link href={`/proyectos/${next.slug}`} className="group shell grid grid-cols-1 items-center gap-10 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-6">
            <p className="t-label text-muted">Siguiente caso</p>
            <p className="t-subtitle-lg mt-5 transition-colors duration-300 group-hover:text-brand">{next.brand}</p>
            <p className="mt-4 inline-flex items-center gap-2 font-medium text-brand">
              <span className="link-underline">Ver el caso</span>
              <Arrow className="arrow-nudge" />
            </p>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-stage)] bg-mist px-6 pb-8 pt-10 md:col-span-6">
            <div className="stage-zoom">
              <ProjectShot project={next} sizes="(min-width: 768px) 45vw, 92vw" className="drop-shadow-device" />
            </div>
          </div>
        </Link>
      </nav>

      <div className="pt-20 md:pt-28">
        <FinalCta title="¿Cómo sería la web de tu empresa?" />
      </div>
    </>
  );
}
