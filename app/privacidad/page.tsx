import { PageIntro } from "@/components/sections/page-intro";
import { LegalProse } from "@/components/sections/legal-prose";
import { pageMetadata } from "@/lib/seo";
import { CONTACT } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Política de privacidad",
  description: "Cómo trata Potenaris los datos personales que recibe a través de este sitio web.",
  path: "/privacidad",
  noindex: true,
});

export default function PrivacidadPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Política de privacidad" />
      <LegalProse updated="9 de diciembre de 2026">
        <p>
          Esta política explica qué datos personales recogemos a través de potenaris.com, para qué los
          usamos y qué derechos tienes, conforme al Reglamento General de Protección de Datos (RGPD) y a
          la Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales.
        </p>

        <h2>Responsable del tratamiento</h2>
        <p>
          Potenaris. Puedes contactar con nosotros para cualquier cuestión relacionada con tus datos en{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>

        <h2>Qué datos tratamos</h2>
        <p>Cuando nos escribes a través del formulario, por email o por WhatsApp, podemos tratar:</p>
        <ul>
          <li>Tu nombre y tus datos de contacto (email y, si lo indicas, teléfono).</li>
          <li>El nombre y el sector de tu empresa o negocio, y la dirección de su web o perfil si la compartes.</li>
          <li>La información que decidas contarnos en tu mensaje.</li>
        </ul>

        <h2>Para qué los usamos y con qué base</h2>
        <p>
          Usamos estos datos únicamente para responder a tu solicitud, preparar una propuesta y, si
          decides contratar, prestar el servicio. La base jurídica es tu
          consentimiento al enviar la solicitud y la aplicación de medidas precontractuales a petición
          tuya. No usamos tus datos para enviarte publicidad.
        </p>

        <h2>Con quién se comparten</h2>
        <p>
          No vendemos ni cedemos tus datos. Para funcionar, este sitio y nuestra comunicación se apoyan en
          proveedores que pueden tratar datos por cuenta nuestra: el alojamiento de la web, el servicio de
          envío del formulario, nuestro proveedor de correo electrónico y, si aceptas las cookies de
          analítica, PostHog. Si eliges escribirnos por
          WhatsApp o agendar una llamada a través de Calendly, esos servicios aplican sus propias políticas
          de privacidad. Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico
          Europeo con las garantías previstas en el RGPD, como las cláusulas contractuales tipo o el Marco
          de Privacidad de Datos UE-EE. UU.
        </p>

        <h2>Cuánto tiempo los conservamos</h2>
        <p>
          Únicamente durante el tiempo necesario para atender tu solicitud y, si contratas un servicio,
          durante la relación profesional y los plazos que exijan las obligaciones legales aplicables.
        </p>

        <h2>Tus derechos</h2>
        <p>
          Puedes acceder a tus datos, rectificarlos, suprimirlos, oponerte a su tratamiento, solicitar su
          limitación o su portabilidad y retirar tu consentimiento en cualquier momento escribiendo a{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. Si consideras que no hemos atendido
          correctamente tu solicitud, puedes presentar una reclamación ante la Agencia Española de
          Protección de Datos (aepd.es).
        </p>

        <h2 id="cookies">Cookies y analítica</h2>
        <p>
          Este sitio no utiliza cookies de publicidad. Solo si las aceptas en el aviso de cookies,
          usamos PostHog, un servicio de analítica con servidores en la Unión Europea, para saber de
          forma agregada qué páginas se visitan, cuánto duran las visitas, de dónde llegan (por
          ejemplo, un buscador o un enlace) y desde qué tipo de dispositivo y navegador, y cuántas
          veces se usan las vías de contacto. La base jurídica es tu consentimiento.
        </p>
        <p>
          Para ello, PostHog guarda en tu navegador un identificador anónimo: una cookie, que caduca a
          los 12 meses, y su copia en el almacenamiento local, ambas con nombres que empiezan por «ph_». No grabamos
          tu sesión, no recogemos lo que escribes en los formularios y no te identificamos. Si no aceptas,
          no se carga nada de PostHog. Puedes cambiar tu elección cuando quieras desde el enlace
          «Cookies» del pie de página; al retirarla, borramos ese identificador.
        </p>
        <p>
          Guardamos tu elección en tu navegador para no volver a preguntarte. Los servicios externos a
          los que enlazamos, como WhatsApp o Calendly, pueden usar sus propias cookies cuando accedes a
          ellos.
        </p>
      </LegalProse>
    </>
  );
}
