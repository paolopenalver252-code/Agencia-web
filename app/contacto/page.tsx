import { PageIntro } from "@/components/sections/page-intro";
import { ContactForm } from "@/components/contact/contact-form";
import { Arrow } from "@/components/ui/arrow";
import { pageMetadata } from "@/lib/seo";
import { CONTACT, whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Solicitar propuesta",
  description:
    "Cuéntanos qué necesita tu empresa y te enviaremos una propuesta por escrito con alcance, plazos e inversión. Formulario, WhatsApp, email o videollamada.",
  path: "/contacto",
});

const STEPS = [
  { title: "Nos escribes", text: "Por este formulario, por WhatsApp o por email. Con unas líneas basta." },
  { title: "Hablamos", text: "Revisamos lo que ya tienes y concretamos qué necesitas en una conversación breve." },
  { title: "Recibes la propuesta", text: "Por escrito, con alcance, plazos e inversión. Sin compromiso." },
];

const CHANNELS = [
  { label: "WhatsApp", value: CONTACT.whatsappDisplay, href: whatsappHref(), external: true },
  { label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, external: false },
  { label: "Videollamada", value: "Reservar una videollamada", href: CONTACT.calendlyUrl, external: true },
];

export default function ContactoPage() {
  return (
    <>
      <PageIntro
        title="Cuéntanos qué necesitas."
        lead="Cuéntanos qué ofreces y qué te gustaría mejorar. Te respondemos personalmente y, si encaja, te enviamos una propuesta por escrito."
      />

      <section aria-label="Formulario de contacto" className="shell grid grid-cols-1 gap-12 py-10 md:gap-16 md:py-28 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
          <ContactForm />
        </div>

        <aside className="flex flex-col gap-14 max-md:gap-10 lg:col-span-4 lg:col-start-1 lg:row-start-1">
          <div>
            <h2 className="d-4">Contacto directo</h2>
            <ul className="mt-5 border-t border-line-strong">
              {CHANNELS.map((c) => (
                <li key={c.label} className="border-b border-line-strong">
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="t-small text-muted">{c.label}</span>
                      <span className="link-underline truncate font-medium">{c.value}</span>
                    </span>
                    <Arrow direction={c.external ? "up-right" : "right"} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="d-4">Qué pasa después</h2>
            <ol className="mt-5 flex flex-col gap-6">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <h3 className="t-h4">
                    {i + 1}. {s.title}
                  </h3>
                  <p className="mt-1 max-w-[36ch] text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </section>
    </>
  );
}
