import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/sections/page-intro";
import { FinalCta } from "@/components/sections/final-cta";
import { Arrow } from "@/components/ui/arrow";
import { Button } from "@/components/ui/button";
import { CrmScreen } from "@/components/software/crm-screen";
import { PRODUCTS, STATUS_LABEL, productContactHref, productHref } from "@/lib/content/software";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: `${p.name.replace("Potenaris ", "")} para empresas, en desarrollo`, description: `${p.claim} ${p.summary}`, path: productHref(p) });
}

/** Pantalla de cada producto. Un producto nuevo añade aquí la suya. */
const SCREENS: Record<string, React.ReactNode> = { crm: <CrmScreen /> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageIntro
        title={p.claim}
        lead={p.summary}
        aside={
          <p className="d-4">
            {p.name}
            <span className="block text-muted">{STATUS_LABEL[p.status]}</span>
          </p>
        }
        actions={
          <>
            <Button href={productContactHref(p)} size="lg" arrow>
              Solicitar información
            </Button>
            <Link href="/software" className="group inline-flex items-center gap-2 px-2 font-medium text-brand">
              <Arrow className="arrow-nudge rotate-180" />
              <span className="link-underline">Potenaris Software</span>
            </Link>
          </>
        }
      />

      <section aria-label="Pantalla de muestra" className="py-12 md:py-28">
        <div className="shell">
          {SCREENS[p.slug]}
          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-9 md:mt-24 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="t-h3">Qué queremos resolver</h2>
              <p className="t-lead mt-4 max-w-[54ch] text-ink-soft">{p.problem}</p>
            </div>
            <div className="lg:col-span-5">
              <h2 className="t-h3">Para quién es</h2>
              <p className="t-lead mt-4 text-ink-soft">{p.audience}</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="estado-title" className="section-y bg-surface">
        <div className="shell">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <h2 id="estado-title" className="d-2 lg:col-span-7">
              En qué punto está.
            </h2>
            <p className="t-lead text-ink-soft lg:col-span-5">
              Todavía no está a la venta. Este es el estado real en {p.updated}, no un catálogo de funciones.
            </p>
          </div>

          <div className="mt-8 md:mt-16">
            {p.progress.map((group) => (
              <div key={group.title} className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-line-strong py-7 md:py-10 lg:grid-cols-12" data-reveal>
                <div className="lg:col-span-4">
                  <h3 className="d-4">{group.title}</h3>
                  <p className="mt-2 text-ink-soft">{group.note}</p>
                </div>
                <dl className="grid grid-cols-1 gap-x-10 gap-y-7 max-md:gap-y-4 sm:grid-cols-2 lg:col-span-8">
                  {group.items.map((item) => (
                    <div key={item.name}>
                      <dt className="t-h4">{item.name}</dt>
                      <dd className="mt-1.5 text-ink-soft max-md:mt-0.5">{item.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        title="Cuéntanos cómo trabaja tu empresa."
        lead="Te respondemos personalmente, te contamos cómo avanza y te avisamos cuando haya una demostración que enseñarte."
        href={productContactHref(p)}
        action="Solicitar información"
      />
    </>
  );
}
