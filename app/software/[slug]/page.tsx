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
  return pageMetadata({ title: `${p.name.replace("Potenaris ", "")} para empresas, en acceso anticipado`, description: `${p.claim} ${p.summary}`, path: productHref(p) });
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
              Lo que ya hace.
            </h2>
            <p className="t-lead text-ink-soft lg:col-span-5">
              Buscamos las primeras empresas. Te lo enseñamos funcionando y vemos juntos cómo encaja en tu negocio.
            </p>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-x-10 border-t border-line-strong sm:grid-cols-2 md:mt-16 lg:grid-cols-3" data-reveal>
            {p.works.map((item) => (
              <div key={item.name} className="border-b border-line-strong py-5 md:py-8">
                <dt className="d-4">{item.name}</dt>
                <dd className="mt-2 max-w-[38ch] text-ink-soft">{item.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-7 max-w-[72ch] text-ink-soft md:mt-10">
            <strong className="font-semibold text-ink">Lo siguiente:</strong> {p.next.charAt(0).toLowerCase() + p.next.slice(1)}{" "}
            <span className="text-muted">Estado en {p.updated}.</span>
          </p>
        </div>
      </section>

      <FinalCta
        title="Cuéntanos cómo trabaja tu empresa."
        lead="Te respondemos personalmente, te lo enseñamos funcionando y te decimos con claridad qué hace ya y qué faltaría en tu caso."
        href={productContactHref(p)}
        action="Solicitar información"
      />
    </>
  );
}
