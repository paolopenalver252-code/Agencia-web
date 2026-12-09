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
        eyebrow="Contacto"
        title="Solicita una propuesta para tu empresa."
        lead="Cuéntanos qué ofreces y qué te gustaría mejorar. Te respondemos personalmente y, si encaja, te enviamos una propuesta por escrito."
      />

      <section aria-label="Formulario de contacto" className="pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <ContactForm />
          </div>

          <aside className="flex flex-col gap-10 lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:pt-2">
            <div>
              <h2 className="t-label text-muted">Qué pasa después</h2>
              <ol className="mt-5 flex flex-col">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="relative grid grid-cols-[2.25rem_1fr] gap-4 pb-7 last:pb-0">
                    {i < STEPS.length - 1 ? (
                      <span aria-hidden className="absolute bottom-0 left-[1.0625rem] top-10 w-px bg-line-strong" />
                    ) : null}
                    <span className="flex size-9 items-center justify-center rounded-full border border-brand-line bg-surface text-[0.8125rem] font-semibold text-brand">
                      {i + 1}
                    </span>
                    <div className="pt-1">
                      <h3 className="t-h4">{s.title}</h3>
                      <p className="t-small mt-1 text-muted">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="t-label text-muted">Contacto directo</h2>
              <ul className="card mt-5 divide-y divide-line">
                {CHANNELS.map((c) => (
                  <li key={c.label}>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-canvas"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="t-xs text-muted">{c.label}</span>
                        <span className="mt-0.5 truncate font-medium">{c.value}</span>
                      </span>
                      <Arrow direction={c.external ? "up-right" : "right"} className="arrow-nudge text-brand" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="t-small mt-5 text-muted">Trabajamos en remoto con empresas de toda España.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
