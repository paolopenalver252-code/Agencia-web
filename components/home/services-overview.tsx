import { SectionHead } from "@/components/sections/section-head";
import { ServicesSwipe } from "@/components/home/services-swipe";
import { ServicesConsole } from "@/components/home/services-console";
import { ServiceVisual } from "@/components/services/service-visual";
import { ScrollGrow } from "@/components/ui/scroll-grow";
import { SERVICES } from "@/lib/content/services";

/** Cuántos elementos de «qué incluye» se enseñan en la portada. */
const SHOWN = 3;

/**
 * Servicios: una consola clara con los tres servicios. A la izquierda, el
 * selector y lo esencial de cada uno; a la derecha, su ilustración. El
 * detalle completo (qué resuelve, todo lo que incluye) vive en /servicios. En
 * teléfono, tarjetas que se deslizan (ServicesSwipe) en lugar de la consola.
 */
export function ServicesOverview() {
  return (
    <section aria-labelledby="servicios-title" className="section-y">
      <div className="shell">
        {/* data-line: referencias para la línea de scroll (components/home/scroll-line.tsx).
            La línea cruza el titular y sale por debajo: en móvil, entre el titular
            y la entrada (por eso más separación, gap-10). */}
        <div data-line="head">
          <SectionHead
            className="gap-10 max-md:gap-5"
            eyebrow="Servicios"
            id="servicios-title"
            title="Qué puedes contratar."
            lead="Tres servicios con un mismo objetivo: que tu empresa se presente con claridad y que contactarte sea fácil. Se contratan por separado o juntos."
          />
        </div>
      </div>
      <ServicesSwipe />
      {/* La consola espera pequeña a la izquierda, viaja al centro y se abre a
          pantalla completa con el scroll. En escritorio sale del contenedor:
          abierta ocupa casi todo el ancho de la ventana. En escritorio la línea
          sale por la izquierda bajo el titular, por el hueco de este margen. */}
      <div
        data-line="console"
        className="mx-auto mt-12 max-w-[80rem] px-5 max-md:hidden md:mt-16 md:px-8 lg:mt-24 lg:max-w-none lg:px-[clamp(1.25rem,2.5vw,2.5rem)]"
      >
        <ScrollGrow alignTo='[data-line="head"]'>
          <ServicesConsole
            items={SERVICES.map((s) => ({
              id: s.id,
              n: s.n,
              name: s.name,
              claim: s.claim,
              includes: s.includes.slice(0, SHOWN),
              more: Math.max(0, s.includes.length - SHOWN),
              visual: <ServiceVisual id={s.id} className="w-full" />,
            }))}
          />
        </ScrollGrow>
      </div>
    </section>
  );
}
