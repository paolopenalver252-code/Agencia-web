import { Button } from "@/components/ui/button";
import { RevealImage } from "@/components/ui/reveal-image";
import { Words } from "@/components/ui/words";
import { PRODUCTS, STATUS_LABEL, productContactHref } from "@/lib/content/software";
import scene from "@/public/images/escenarios/crm.webp";

/** Potenaris Software: titular y entrada desplazada, y el CRM a lo grande. */
export function SoftwareOverview() {
  const crm = PRODUCTS[0];
  return (
    <section aria-labelledby="software-title" className="section-y bg-surface">
      <div className="shell">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <h2 id="software-title" className="d-1 lg:col-span-7" data-reveal="words">
            <Words>También creamos nuestro propio software.</Words>
          </h2>
          <p className="t-lead max-w-[38ch] self-end pb-1 text-muted lg:col-span-5 lg:col-start-8" data-reveal>
            Conocemos por dentro los negocios para los que hacemos webs. Ahora construimos el programa con el que
            trabajar cada día: un CRM que se adapta a cada uno.
          </p>
        </div>

        <RevealImage
          src={scene}
          alt="Pantalla de contactos de Potenaris CRM, con datos ficticios, en un monitor junto a unas piezas modulares azules y blancas."
          sizes="(min-width: 1280px) 75rem, 92vw"
          className="mt-8 aspect-[4/3] md:mt-20 md:aspect-[16/9]"
          position="22% 55%"
        />

        <div className="mt-7 grid grid-cols-1 gap-7 lg:mt-9 lg:grid-cols-12 lg:gap-10" data-reveal>
          <div className="lg:col-span-7">
            <h3 className="d-3">{crm.name}</h3>
            <p className="mt-3 max-w-[56ch] text-muted">
              {crm.claim} {STATUS_LABEL[crm.status]}: aún no se vende.{" "}
              <span className="max-md:hidden">Pide información y te avisaremos cuando haya una demostración. </span>
              <span className="max-md:mt-2 max-md:block max-md:text-[0.875rem]">Los datos de la imagen son ficticios.</span>
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-3 max-md:flex-col max-md:items-stretch max-md:gap-1 lg:col-span-5 lg:justify-end">
            <Button href={productContactHref(crm)} size="lg" arrow>
              Solicitar información
            </Button>
            <Button href="/software#como-funciona" size="lg" variant="secondary" className="btn-soft">
              Ver cómo funciona
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
