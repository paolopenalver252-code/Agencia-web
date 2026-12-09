import Link from "next/link";
import { CookieSettingsLink } from "@/components/layout/cookie-consent";
import { Logo } from "@/components/brand/logo";
import { Arrow } from "@/components/ui/arrow";
import { SERVICES } from "@/lib/content/services";
import { CONTACT, NAV_LINKS, PRIMARY_CTA, whatsappHref } from "@/lib/site";

const LEGAL = [
  { label: "Privacidad", href: "/privacidad" },
  { label: "Términos", href: "/terminos" },
];

const linkClass = "link-underline text-ink-soft transition-colors hover:text-ink";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="shell grid grid-cols-1 gap-12 pb-14 pt-16 sm:grid-cols-2 md:pt-20 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col items-start gap-5 sm:col-span-2 lg:col-span-4">
          <Logo />
          <p className="max-w-[34ch] text-muted">
            Diseño y desarrollo web para empresas que quieren presentarse a la altura de lo que ofrecen.
          </p>
          <Link href={PRIMARY_CTA.href} className="group inline-flex items-center gap-2 font-medium text-brand">
            <span className="link-underline">{PRIMARY_CTA.label}</span>
            <Arrow className="arrow-nudge" />
          </Link>
        </div>

        <nav aria-label="Pie de página" className="lg:col-span-2 lg:col-start-6">
          <h2 className="t-label mb-5 text-muted">Navegación</h2>
          <ul className="flex flex-col gap-3">
            {[{ label: "Inicio", href: "/" }, ...NAV_LINKS, { label: "Contacto", href: "/contacto" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h2 className="t-label mb-5 text-muted">Servicios</h2>
          <ul className="flex flex-col gap-3">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link href={`/servicios#${s.id}`} className={linkClass}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <h2 className="t-label mb-5 text-muted">Contacto</h2>
          <ul className="flex flex-col gap-3">
            <li>
              <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink-soft hover:text-ink">
                <span className="link-underline">WhatsApp · {CONTACT.whatsappDisplay}</span>
                <Arrow direction="up-right" className="size-3.5" />
              </a>
            </li>
            <li>
              <a href={CONTACT.calendlyUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink-soft hover:text-ink">
                <span className="link-underline">Reservar una videollamada</span>
                <Arrow direction="up-right" className="size-3.5" />
              </a>
            </li>
          </ul>
          <p className="t-small mt-6 text-muted">Trabajamos en remoto con empresas de toda España.</p>
        </div>
      </div>

      <div className="shell">
        <div className="flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-small text-muted">© {new Date().getFullYear()} Potenaris · potenaris.com</p>
          <ul className="flex gap-6">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="t-small link-underline text-muted hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
            {/* Vuelve a abrir el aviso de cookies (solo donde hay analítica) */}
            <CookieSettingsLink className="t-small link-underline cursor-pointer text-muted hover:text-ink" />
          </ul>
        </div>
      </div>

      {/* Firma: el nombre a todo el ancho como cierre de cada página */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="shell t-display -mb-[0.1em] text-[clamp(4rem,21vw,19rem)] leading-[1.1] text-mist">
          Potenaris
        </p>
      </div>
    </footer>
  );
}
