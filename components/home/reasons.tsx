import type { StaticImageData } from "next/image";
import { RevealImage } from "@/components/ui/reveal-image";
import { Swipe } from "@/components/ui/swipe";
import { Words } from "@/components/ui/words";
import { REASONS } from "@/lib/content/method";
import { cn } from "@/lib/utils";
import propuesta from "@/public/images/compromisos/propuesta.webp";
import trato from "@/public/images/compromisos/trato.webp";
import diseno from "@/public/images/compromisos/diseno.webp";
import tecnologia from "@/public/images/compromisos/tecnologia.webp";
import propiedad from "@/public/images/compromisos/propiedad.webp";
import promesas from "@/public/images/compromisos/promesas.webp";

/** Fotografías CC0 (origen y licencia en docs/fotografias.md). */
const PHOTOS: Record<(typeof REASONS)[number]["photo"], { image: StaticImageData; position?: string }> = {
  propuesta: { image: propuesta, position: "35% 45%" },
  trato: { image: trato },
  diseno: { image: diseno, position: "60% 40%" },
  tecnologia: { image: tecnologia },
  propiedad: { image: propiedad, position: "70% 50%" },
  promesas: { image: promesas, position: "60% 50%" },
};

/** Composición: una ancha y una alta por fila, que cambian de lado. */
const PLACE = [
  { cell: "lg:col-span-7", wide: true },
  { cell: "lg:col-span-4 lg:col-start-9 lg:mt-32", wide: false },
  { cell: "lg:col-span-4", wide: false },
  { cell: "lg:col-span-7 lg:col-start-6 lg:mt-20", wide: true },
  { cell: "lg:col-span-7", wide: true },
  { cell: "lg:col-span-4 lg:col-start-9 lg:mt-32", wide: false },
];

/** Por qué Potenaris: seis compromisos comprobables, cada uno con su fotografía. */
export function Reasons() {
  return (
    <section aria-labelledby="razones-title" className="section-y bg-surface">
      <div className="shell">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <h2 id="razones-title" className="d-2 lg:col-span-7" data-reveal="words">
            <Words>Por qué Potenaris: compromisos que puedes comprobar.</Words>
          </h2>
          <p className="t-lead max-w-[38ch] text-muted lg:col-span-5 lg:col-start-8" data-reveal>
            No publicamos cifras ni testimonios que no podamos demostrar. Esto sí puedes verificarlo desde la primera
            conversación.
          </p>
        </div>
        <div className="mt-8 md:mt-20">
          <Swipe label="Compromisos" className="md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-14 lg:grid-cols-12 lg:gap-y-24">
          {REASONS.map((r, i) => {
            const p = PHOTOS[r.photo];
            const { cell, wide } = PLACE[i];
            return (
              <li key={r.title} className={cn("group", cell)}>
                <RevealImage
                  src={p.image}
                  alt=""
                  sizes={`(min-width: 1024px) ${wide ? "46rem" : "26rem"}, (min-width: 768px) 46vw, 82vw`}
                  className={cn("aspect-[4/3]", wide ? "lg:aspect-[16/10]" : "lg:aspect-[4/5]")}
                  position={p.position}
                />
                <h3 className="d-3 mt-6 max-md:mt-5 max-md:text-[1.375rem]">{r.title}</h3>
                <p className="mt-2.5 max-w-[46ch] text-muted">
                  {r.text} <span className="font-medium text-ink max-md:mt-2 max-md:block">Lo compruebas {r.proof}.</span>
                </p>
              </li>
            );
          })}
          </Swipe>
        </div>
      </div>
    </section>
  );
}
