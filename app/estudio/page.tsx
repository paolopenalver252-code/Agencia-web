import { PageIntro } from "@/components/sections/page-intro";
import { SectionHead } from "@/components/sections/section-head";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { REASONS } from "@/lib/content/method";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import { Words } from "@/components/ui/words";

export const metadata = pageMetadata({
  title: "Quiénes somos: estudio de diseño y desarrollo web",
  description:
    "Potenaris es un estudio independiente de diseño y desarrollo web que trabaja en remoto con empresas de toda España: trato directo, un proceso claro y webs a medida.",
  path: "/estudio",
});

const FACTS = [
  { label: "Qué somos", value: "Un estudio independiente de diseño y desarrollo web" },
  { label: "Dónde", value: "En remoto, con empresas de toda España" },
  { label: "Cómo", value: "Trato directo, de la primera conversación a la entrega" },
];

const SECTORS = [
  {
    title: "Salud y bienestar",
    text: "Centros de fisioterapia, osteopatía, estética y bienestar, donde la confianza se decide antes de la primera visita.",
  },
  {
    title: "Servicios profesionales",
    text: "Asesorías, consultorías y despachos que necesitan explicar con claridad servicios que el cliente no ve hasta contratarlos.",
  },
  {
    title: "Otras empresas",
    text: "Negocios locales y empresas de servicios que quieren una web a la altura de lo que ofrecen, cuando el proyecto encaja.",
  },
];

const NOT_DOING = [
  "No partimos de plantillas genéricas.",
  "No prometemos posiciones en Google ni un número de clientes.",
  "No añadimos efectos que no ayudan a entender ni a decidir.",
  "No publicamos testimonios, clientes ni cifras que no podamos demostrar.",
];

export default function EstudioPage() {
  return (
    <>
      <PageIntro
        eyebrow="Potenaris"
        title="Un estudio pequeño, a propósito."
        lead="Potenaris diseña y desarrolla webs para empresas que quieren presentarse a la altura de lo que ofrecen. Sin capas intermedias: quien diseña y construye tu web es quien habla contigo."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
        aside={
          <dl className="card divide-y divide-line">
            {FACTS.map((f) => (
              <div key={f.label} className="p-5 md:p-6">
                <dt className="t-label text-muted">{f.label}</dt>
                <dd className="mt-1.5 font-medium text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <section aria-labelledby="origen-title" className="section-y bg-surface">
        <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <h2 id="origen-title" className="t-display max-w-[32ch] text-balance text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-[1.12] tracking-[0.006em]" data-reveal="words">
              <Words>Quien aún no es tu cliente no puede ver la calidad de tu trabajo. Solo ve tu web.</Words>
            </h2>
          </div>
          <div className="t-lead flex flex-col gap-6 text-muted lg:col-span-5 lg:col-start-8">
            <p data-reveal>
              Muchas empresas hacen un trabajo excelente y se presentan con una web que no lo refleja: textos
              genéricos, una estructura de hace años y un camino confuso hasta el contacto.
            </p>
            <p data-reveal>
              Potenaris existe para cerrar esa distancia. Combinamos estrategia, diseño y desarrollo para que la
              calidad de una empresa se perciba desde la primera visita y para que contactarla resulte sencillo.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="sectores-title" className="section-y border-t border-line">
        <div className="shell">
          <SectionHead
            eyebrow="Con quién trabajamos"
            id="sectores-title"
            title="Empresas que venden confianza."
            lead="Conocemos especialmente los sectores donde el cliente decide por la seriedad que percibe, pero no limitamos la marca a uno solo."
          />
          <ul className="mt-12 grid grid-cols-1 gap-5 md:mt-16 md:grid-cols-3">
            {SECTORS.map((s, i) => (
              <li
                key={s.title}
                data-reveal
                style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
                className="card flex flex-col p-7 md:p-8"
              >
                <span className="t-small font-semibold tabular-nums text-brand">0{i + 1}</span>
                <h3 className="t-h3 mt-6">{s.title}</h3>
                <p className="mt-3 text-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="criterio-title" className="section-y border-t border-line bg-surface">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionHead
            layout="stack"
            eyebrow="Criterio"
            id="criterio-title"
            title="Lo que decidimos no hacer."
            className="lg:col-span-5"
          />
          <ul className="lg:col-span-6 lg:col-start-7">
            {NOT_DOING.map((item) => (
              <li key={item} data-reveal className="t-h4 flex gap-4 border-b border-line py-5 font-medium first:border-t">
                <span aria-hidden className="mt-[0.7rem] h-px w-4 shrink-0 bg-brand" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="principios-title" className="section-y border-t border-line">
        <div className="shell">
          <SectionHead eyebrow="Principios" id="principios-title" title="Cómo trabajamos contigo." />
          <ul className="mt-12 grid grid-cols-1 gap-x-10 md:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r) => (
              <li key={r.title} data-reveal className="border-t border-line py-8">
                <h3 className="t-h4">{r.title}</h3>
                <p className="mt-2 max-w-[38ch] text-muted">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta title="Hablemos de tu empresa." />
    </>
  );
}
