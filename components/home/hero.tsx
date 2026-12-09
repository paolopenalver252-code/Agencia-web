import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { DitherVeil } from "@/components/ui/dither-veil";
import { PRIMARY_CTA } from "@/lib/site";
import porcelain from "@/public/images/hero-porcelana.jpg";

const LINES = ["Tu negocio", "merece una web", "extraordinaria."];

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

type FactData = { label?: string; value: string[] };

/**
 * Datos del hero: un compromiso de trabajo (arriba) y la experiencia que
 * indicó el propietario (abajo, 2026-12-05). No son métricas de resultados.
 */
const FACTS = {
  top: { label: "Antes de empezar", value: ["Propuesta", "por escrito"] },
  bottom: { value: ["1 año", "de experiencia"] },
} satisfies Record<string, FactData>;

function Fact({ fact, className, style }: { fact: FactData; className?: string; style?: React.CSSProperties }) {
  return (
    <p className={className} style={style} data-dither-clear>
      {fact.label && <span className="t-label mb-2.5 block text-black">{fact.label}</span>}
      {/* En Anton, como el titular (los datos de Brandly); en escritorio, en una línea
          (el de arriba, sobre la frente de la escultura, por encima del ojo) */}
      <span className="t-display block text-[clamp(1.75rem,1.2rem+1.2vw,2.25rem)] leading-[0.92] tracking-[-0.01em] text-black lg:text-[clamp(1.5rem,0.9rem+0.9vw,2.25rem)]">
        {/* Móvil y tableta: en dos líneas, sobre el lado en blanco de la foto */}
        {fact.value.map((part, i) => (
          <span key={part} className="block lg:inline">
            {i > 0 && " "}
            {part}
          </span>
        ))}
      </span>
    </p>
  );
}

/**
 * Hero. Composición de Brandly en clave Potenaris: la cabeza de porcelana a
 * sangre (su lado vacío acoge el titular), titular arriba a la izquierda, el
 * dato arriba a la derecha, las acciones abajo a la izquierda y la experiencia
 * abajo a la derecha (como los «5+ YEARS» de Brandly). Mínimo por petición del
 * propietario (2026-12-05): sin entradilla y sin accesos de contacto. La tipografía, también de Brandly (2026-12-05): el
 * titular en Anton, compacto y enorme, llena el hueco hasta la nariz de la
 * escultura (tamaño en `t-hero-xl`), por delante de ella; márgenes laterales
 * reducidos y sin ancho máximo. En móvil y tableta el texto va primero, a todo
 * el ancho, y la imagen después, con los dos datos sobre su lado en blanco.
 * El fondo de la fotografía es blanco puro: el hero usa `bg-surface` para
 * que no haya costura.
 */
export function Hero() {
  const d = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as React.CSSProperties;
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-surface">
      {/* Alto: la pantalla, pero no más que el 75 % del ancho (en una pantalla vertical
          ancha, como un iPad Pro, la foto se agrandaría hasta tapar el titular) */}
      <div className="relative flex flex-col lg:min-h-[max(40rem,min(calc(100svh-4.375rem),75vw))]">
        {/* Márgenes reducidos y sin ancho máximo, como en Brandly: el titular es el
            elemento gráfico del hero y se lleva todo el hueco hasta la escultura */}
        <div className="@container relative z-10 flex flex-col px-5 pt-28 md:px-8 md:pt-36 lg:flex-1 lg:justify-between lg:px-10 lg:pb-14 lg:pt-32">
          {/* Arriba: titular y primer dato */}
          <div className="flex items-start justify-between gap-10">
            <div>
              <Eyebrow tone="ink" className="rise-in">
                Diseño y desarrollo web para empresas
              </Eyebrow>
              {/* Anton en negro, compacto (t-hero-xl). Va por delante de la escultura,
                  como en Brandly. Cada línea sube desde su máscara (.line); con la
                  intro, espera en pausa a que se abra. */}
              <h1 id="hero-title" className="t-hero-xl mt-6 whitespace-nowrap text-black md:mt-8">
                {LINES.map((line, i) => (
                  <span key={line} className="line">
                    <span style={{ "--line-delay": `${120 + i * 80}ms` } as React.CSSProperties}>{line}</span>{" "}
                  </span>
                ))}
              </h1>
            </div>
            <Fact fact={FACTS.top} className="rise-in hidden whitespace-nowrap pt-1 text-right lg:block" />
          </div>

          {/* Abajo: las acciones y, en escritorio, la experiencia */}
          <div className="mt-10 flex items-end justify-between gap-10 pb-14 md:mt-12 lg:mt-8 lg:pb-0">
            <div className="rise-in flex flex-1 flex-col gap-3 xs:flex-row xs:flex-wrap" style={d(360)}>
              <Button href={PRIMARY_CTA.href} size="lg" arrow>
                {PRIMARY_CTA.label}
              </Button>
              <Button href="/proyectos" size="lg" variant="secondary">
                Ver proyectos
              </Button>
            </div>
            <Fact fact={FACTS.bottom} className="rise-in hidden whitespace-nowrap text-right lg:block" style={d(360)} />
          </div>
        </div>
        {/* Fotografía: a sangre en escritorio, desplazada un 7vw a la derecha (el mismo
            tamaño; solo se mueve) para dar sitio al titular; en flujo, tras el texto, en
            móvil. Va después del texto también en el código: si un móvil lento pinta la página a
            medias, la foto no aparece arriba para bajar después (salto de contenido). */}
        <div className="hero-photo pointer-events-none relative aspect-square overflow-hidden sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:left-[7vw] lg:-right-[7vw] lg:aspect-auto">
          <Image
            src={porcelain}
            alt=""
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 100vw, 180vw"
            className="h-full w-full object-cover object-[72%_50%] lg:object-right"
          />
          <DitherVeil
            src={porcelain.src}
            pixelSize={1}
            levels={3}
            inkColor="#263752"
            paperColor="#ffffff"
            contrast={1}
            brightness={0}
            gamma={1.35}
            revealRadius={130}
            softness={0.6}
            linger={0.7}
          />
          {/* Móvil y tableta: los dos datos, sobre el lado en blanco de la fotografía */}
          <div className="absolute inset-0 flex flex-col justify-between px-5 py-6 sm:py-10 md:px-8 lg:hidden">
            <Fact fact={FACTS.top} className="whitespace-nowrap" />
            <Fact fact={FACTS.bottom} className="whitespace-nowrap" />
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
