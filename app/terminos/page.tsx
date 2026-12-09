import { PageIntro } from "@/components/sections/page-intro";
import { LegalProse } from "@/components/sections/legal-prose";
import { pageMetadata } from "@/lib/seo";
import { CONTACT } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Términos y condiciones",
  description: "Condiciones de uso de potenaris.com y de contratación de los servicios de Potenaris.",
  path: "/terminos",
  noindex: true,
});

export default function TerminosPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Términos y condiciones" />
      <LegalProse updated="27 de octubre de 2026">
        <p>
          Estos términos regulan el uso de este sitio web y la contratación de los servicios de Potenaris.
        </p>

        <h2>Servicios</h2>
        <p>
          Potenaris ofrece servicios de diseño y desarrollo web, rediseño web y soluciones digitales
          complementarias (presencia en Google, reservas, formularios y automatizaciones) para empresas y
          profesionales.
          La descripción de cada servicio en este sitio es orientativa: el alcance concreto de cada
          proyecto se define por escrito antes de empezar.
        </p>

        <h2>Presupuestos</h2>
        <p>
          Cada proyecto se presupuesta de forma individual después de una primera conversación, en una propuesta por
          escrito que detalla el alcance, los plazos y la inversión. Ningún trabajo comienza sin que esa
          propuesta haya sido aceptada.
        </p>

        <h2>Resultados</h2>
        <p>
          Trabajamos para mejorar la presencia digital y la capacidad de contacto de cada negocio, pero no
          garantizamos posiciones concretas en buscadores ni un volumen determinado de clientes, ya que
          dependen de factores ajenos a nuestro control.
        </p>

        <h2>Propiedad intelectual</h2>
        <p>
          Los entregables desarrollados específicamente para un cliente pasan a ser de su propiedad una vez
          completado el pago acordado, salvo las herramientas o sistemas de uso interno de Potenaris. Los
          contenidos de este sitio web, incluidos los proyectos conceptuales, pertenecen a Potenaris.
        </p>

        <h2>Contacto</h2>
        <p>
          Para cualquier consulta sobre estos términos, escríbenos a{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>

        <h2>Legislación aplicable</h2>
        <p>Estos términos se rigen por la legislación española.</p>
      </LegalProse>
    </>
  );
}
