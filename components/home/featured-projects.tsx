import { DemosCarousel } from "@/components/home/demos-carousel";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";
import { Words } from "@/components/ui/words";
import { DEMOS_NOTE } from "@/lib/content/demos";

/**
 * Trabajo seleccionado: la única sección nocturna de la portada. Rompe el
 * ritmo claro justo donde el visitante evalúa la capacidad de diseño, con el
 * anillo de las demos publicadas a todo el ancho.
 */
export function FeaturedProjects() {
  return (
    <section aria-labelledby="proyectos-title" className="on-brand section-y bg-night text-white">
      <div className="shell">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Eyebrow tone="inverse">Trabajo seleccionado</Eyebrow>
            <h2 id="proyectos-title" className="t-h2 mt-5 max-w-[26ch]" data-reveal="words">
              <Words>Cómo resolvemos la web de una empresa.</Words>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-6 lg:col-span-5" data-reveal>
            <p className="t-lead max-w-[42ch] text-white/70">{DEMOS_NOTE}</p>
            <Button href="/proyectos" variant="inverse-outline" arrow>
              Ver todos los proyectos
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-8 md:mt-10">
        <DemosCarousel />
      </div>
    </section>
  );
}
