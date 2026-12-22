import Link from "next/link";
import { PageIntro } from "@/components/sections/page-intro";
import { FinalCta } from "@/components/sections/final-cta";
import { Button } from "@/components/ui/button";
import { RevealImage } from "@/components/ui/reveal-image";
import { Arrow } from "@/components/ui/arrow";
import { Words } from "@/components/ui/words";
import { pageMetadata } from "@/lib/seo";
import { PRIMARY_CTA } from "@/lib/site";
import codigo from "@/public/images/compromisos/tecnologia.webp";
import oficio from "@/public/images/compromisos/promesas.webp";

export const metadata = pageMetadata({
  title: "Quiénes somos: diseño web y software propio",
  description:
    "Potenaris es un estudio independiente que diseña y programa webs a medida y desarrolla software propio. Trabajamos en remoto con empresas de toda España y con trato directo.",
  path: "/estudio",
});

const SECTORS = [
  {
    title: "Salud y bienestar",
    text: "Centros de fisioterapia, osteopatía, estética y bienestar, donde la confianza se decide antes de la primera visita.",
  },
  {
    title: "Inmobiliarias y concesionarios",
    text: "Negocios con catálogo, donde encontrar el inmueble o el coche tiene que ser tan fácil como preguntar por él.",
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
        title="Un estudio pequeño, a propósito."
        lead="Quien diseña y programa tu web es quien habla contigo, de la primera conversación a la entrega. Trabajamos en remoto, con empresas de toda España."
        actions={
          <Button href={PRIMARY_CTA.href} size="lg" arrow>
            {PRIMARY_CTA.label}
          </Button>
        }
      />

      <section aria-labelledby="origen-title" className="shell grid grid-cols-1 gap-7 py-12 md:gap-12 md:py-28 lg:grid-cols-12 lg:gap-10">
        <RevealImage src={codigo} alt="Un portátil con código en pantalla." sizes="(min-width: 1024px) 56vw, 92vw" className="aspect-[4/3] lg:col-span-7" eager />
        <div className="flex flex-col justify-end lg:col-span-4 lg:col-start-9">
          <h2 id="origen-title" className="d-3" data-reveal="words">
            <Words>Quien aún no es tu cliente no puede ver la calidad de tu trabajo. Solo ve tu web.</Words>
          </h2>
          <p className="mt-6 text-muted" data-reveal>
            Muchas empresas hacen un trabajo excelente y se presentan con textos genéricos, una estructura de hace años y
            un camino confuso hasta el contacto. Potenaris existe para cerrar esa distancia.
          </p>
          <p className="mt-4 text-muted" data-reveal>
            Y como conocemos cómo trabajan esos negocios por dentro, también construimos software para ellos. El primero es
            un CRM que se adapta a cada negocio.
          </p>
          <Link href="/software" className="group mt-6 inline-flex items-center gap-2.5 self-start font-medium">
            <span className="link-line">Potenaris Software</span>
            <Arrow className="arrow-nudge" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="sectores-title" className="section-y bg-surface">
        <div className="shell">
          <h2 id="sectores-title" className="d-2 max-w-[16ch]" data-reveal="words">
            <Words>Empresas a las que se elige por confianza.</Words>
          </h2>
          <ul className="mt-8 md:mt-20">
            {SECTORS.map((s) => (
              <li key={s.title} data-reveal className="grid grid-cols-1 gap-3 border-t border-line-strong py-7 max-md:gap-1.5 max-md:py-5 md:py-9 lg:grid-cols-12 lg:gap-10">
                <h3 className="d-3 lg:col-span-6">{s.title}</h3>
                <p className="max-w-[48ch] text-muted lg:col-span-5 lg:col-start-8 lg:pt-2">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="criterio-title" className="section-y">
        <div className="shell grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <h2 id="criterio-title" className="d-2 max-w-[12ch]" data-reveal="words">
              <Words>Lo que decidimos no hacer.</Words>
            </h2>
            <ul className="mt-7 border-t border-line-strong md:mt-16">
              {NOT_DOING.map((item) => (
                <li key={item} data-reveal className="d-4 border-b border-line-strong py-6 max-md:py-4 max-md:text-[1.125rem]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <RevealImage src={oficio} alt="Cepillos de carpintero sobre un banco de trabajo." sizes="(min-width: 1024px) 40vw, 92vw" className="aspect-[4/3] self-end md:aspect-[4/5] lg:col-span-5 lg:col-start-8" position="60% 50%" />
        </div>
      </section>

      <FinalCta title="Hablemos de tu empresa." />
    </>
  );
}
