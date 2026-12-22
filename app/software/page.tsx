import { PageIntro } from "@/components/sections/page-intro";
import { Words } from "@/components/ui/words";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { RevealImage } from "@/components/ui/reveal-image";
import { HowItWorks } from "@/components/software/how-it-works";
import { PRODUCTS, STATUS_LABEL, productContactHref, productHref } from "@/lib/content/software";
import { pageMetadata } from "@/lib/seo";
import scene from "@/public/images/escenarios/crm.webp";

export const metadata = pageMetadata({
  title: "Software propio y CRM para empresas",
  description:
    "Potenaris desarrolla su propio software. El primero, un CRM pensado para adaptarse a cada negocio, está en desarrollo: qué hace, cómo va y cómo pedir información.",
  path: "/software",
});

const REASONS = [
  {
    title: "Se adapta a tu negocio",
    text: "Un programa genérico obliga a todos a trabajar igual. Partimos de una misma base y la ajustamos a lo que vendes, a tus pasos y a las palabras que usas.",
  },
  {
    title: "Unido a tu web",
    text: "Hacemos la web y el programa, así que los diseñamos para que hablen entre sí. Lo que publicas y lo que te piden no debería copiarse a mano.",
  },
  {
    title: "Cada empresa, en su espacio",
    text: "Los datos de cada cliente se guardan separados de los del resto, y cada persona de tu equipo entra con sus propios permisos.",
  },
];

export default function SoftwarePage() {
  const crm = PRODUCTS[0];
  return (
    <>
      <PageIntro
        title="Software propio, adaptado a tu negocio."
        lead="Además de webs, desarrollamos nuestro propio software. Empezamos por un CRM que se ajusta a cómo trabaja cada empresa, sea cual sea su sector."
      />

      <section aria-labelledby="productos-title" className="py-12 md:py-28">
        <div className="shell">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <h2 id="productos-title" className="d-2">
                {crm.name}
                <span className="block text-muted">{STATUS_LABEL[crm.status]}</span>
              </h2>
              <p className="t-lead mt-4 max-w-[44ch] text-ink-soft md:mt-6">{crm.claim}</p>
            </div>
            <div className="flex flex-wrap gap-3 max-md:flex-col max-md:gap-1 lg:col-span-5 lg:justify-end">
              <Button href={productHref(crm)} arrow>
                Conocer el CRM
              </Button>
              <Button href={productContactHref(crm)} variant="secondary" className="btn-soft">
                Solicitar información
              </Button>
            </div>
          </div>
          <RevealImage
            src={scene}
            alt="Pantalla de contactos de Potenaris CRM en un monitor, junto a unas piezas modulares azules y blancas."
            sizes="(min-width: 1280px) 75rem, 92vw"
            className="mt-8 aspect-[4/3] md:mt-10 md:aspect-[16/9]"
            position="22% 55%"
          />
          <p className="t-small mt-4 text-muted">Pantalla en desarrollo. Los nombres y los datos son ficticios.</p>
        </div>
      </section>

      <HowItWorks />

      <section aria-labelledby="motivos-title" className="section-y">
        <div className="shell grid grid-cols-1 gap-7 md:gap-10 lg:grid-cols-12">
          <h2 id="motivos-title" className="d-2 max-w-[10ch] lg:col-span-5" data-reveal="words">
            <Words>Cómo lo pensamos.</Words>
          </h2>
          <dl className="lg:col-span-7">
            {REASONS.map((r) => (
              <div key={r.title} className="border-t border-line-strong py-5 md:py-8" data-reveal>
                <dt className="d-4">{r.title}</dt>
                <dd className="mt-3 max-md:mt-1.5 max-w-[56ch] text-ink-soft">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <FinalCta
        title="¿Qué le falta al programa que usas hoy?"
        lead="Cuéntanos a qué te dedicas y qué haces todavía a mano. Nos ayuda a decidir qué construir después."
        action="Solicitar información"
      />
    </>
  );
}
