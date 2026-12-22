import { getImageProps } from "next/image";
import { HeroPieces } from "@/components/home/hero-pieces";
import { HeroScene } from "@/components/home/hero-scene";
import { Button } from "@/components/ui/button";
import { PRIMARY_CTA } from "@/lib/site";
import still from "@/public/images/hero/objeto.webp";

/** La cinta bajo el hero. El propietario pidió expresamente conservarla (2026-12-22). */
const CAPABILITIES = [
  "Estrategia de contenidos",
  "Arquitectura web",
  "Diseño UX/UI",
  "Desarrollo a medida",
  "Rediseño web",
  "SEO técnico",
  "Rendimiento",
  "Accesibilidad",
  "Formularios y reservas",
  "Presencia en Google",
];

const line = (ms: number) => ({ "--line-delay": `${ms}ms` }) as React.CSSProperties;

/**
 * Hero definitivo (2026-12-22, captura del propietario): titular en dos líneas, un
 * objeto modular en 3D y nada más. Sin subtítulo ni botones, por petición expresa.
 * Ocupa la pantalla entera; la cinta va justo debajo y aparece al bajar. Con `hero-3d`,
 * el recorrido (`hero-track`) mide más que la pantalla y el hero se queda fijo mientras
 * el objeto se abre. En el lado izquierdo, un velo azul muy leve. En teléfono no hay
 * 3D ni recorrido extra: el objeto va por piezas (HeroPieces) y hay un único botón.
 */
export function Hero() {
  const { props: poster } = getImageProps({ src: still, alt: "", loading: "eager", fetchPriority: "high", sizes: "(min-width: 64rem) 44vw, 105vw", className: "hero-still" });
  return (
    <section aria-labelledby="hero-title" className="relative bg-stage">
      <div className="hero-track">
        <div className="hero-pin">
          <div className="hero-stage">
            {/* Render de la misma escena: primera imagen y alternativa sin 3D */}
            <picture>
              {/* En teléfono va por piezas (HeroPieces): no se descarga */}
              <source media="(max-width: 47.99rem)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
              {/* eslint-disable-next-line jsx-a11y/alt-text -- props de getImageProps */}
              <img {...poster} />
            </picture>
            <HeroScene />
            <div aria-hidden className="hero-veil" />
            <div className="wide relative">
              <h1 id="hero-title" className="d-hero">
                <span className="line">
                  <span style={line(80)}>Diseño, tecnología</span>{" "}
                </span>
                <span className="line">
                  <span style={line(170)}>y software para crecer</span>
                </span>
              </h1>
            </div>
            <HeroPieces />
            {/* Única acción, y solo en teléfono (propietario, 2026-12-22): al alcance del pulgar */}
            <div className="hero-action wide relative md:hidden">
              <Button href={PRIMARY_CTA.href} size="lg" arrow className="w-full">
                {PRIMARY_CTA.label}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Capacidades: cinta continua (decorativa; la lista real está en Servicios) */}
      <div className="relative border-y border-line bg-surface py-5">
        <div className="marquee-wrap overflow-hidden" aria-hidden>
          <div className="marquee">
            {[0, 1].map((k) => (
              <ul key={k} className="flex shrink-0 items-center">
                {CAPABILITIES.map((c) => (
                  <li key={c} className="flex items-center gap-8 pr-8 text-[1.0625rem] font-medium tracking-[-0.01em] text-black md:text-[1.25rem]">
                    {c}
                    <span className="size-1.5 rounded-full bg-black/35" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <p className="sr-only">Capacidades: {CAPABILITIES.join(", ")}.</p>
      </div>
    </section>
  );
}
