import Link from "next/link";
import { CookieSettingsLink } from "@/components/layout/cookie-consent";
import { Logo } from "@/components/brand/logo";
import { Arrow } from "@/components/ui/arrow";
import { SERVICES } from "@/lib/content/services";
import { PRODUCTS, productHref } from "@/lib/content/software";
import { CLIENT_ACCESS, CONTACT, NAV_LINKS, whatsappHref } from "@/lib/site";

const COLUMNS = [
  { title: "Servicios", links: SERVICES.map((s) => ({ label: s.name, href: `/servicios#${s.id}` })) },
  {
    title: "Software",
    links: [{ label: "Potenaris Software", href: "/software" }, ...PRODUCTS.map((p) => ({ label: p.name.replace("Potenaris ", ""), href: productHref(p) })), CLIENT_ACCESS],
  },
  {
    title: "Potenaris",
    links: [...NAV_LINKS.filter((l) => !["/servicios", "/software"].includes(l.href)).map((l) => (l.href === "/estudio" ? { ...l, label: "Quiénes somos" } : l)), { label: "Contacto", href: "/contacto" }],
  },
];

const LEGAL = [
  { label: "Privacidad", href: "/privacidad" },
  { label: "Términos", href: "/terminos" },
];

export function Footer() {
  return (
    <footer className="bg-white">
      <div className="shell pb-8 pt-14 md:pt-24">
        <div className="grid grid-cols-1 gap-8 md:gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Logo />
            <p className="t-lead mt-6 max-w-[30ch] max-md:mt-4 text-muted">
              Webs a medida y software propio. En remoto, con empresas de toda España.
            </p>
            <ul className="mt-8 flex flex-col items-start gap-1 max-md:mt-5 max-md:gap-0">
              <li>
                <a href={`mailto:${CONTACT.email}`} className="d-4 link-underline max-md:inline-flex max-md:min-h-11 max-md:items-center">
                  {CONTACT.email}
                </a>
              </li>
              <li>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="d-4 link-underline max-md:inline-flex max-md:min-h-11 max-md:items-center">
                  {CONTACT.whatsappDisplay}
                  <span className="sr-only"> (WhatsApp, se abre en una pestaña nueva)</span>
                </a>
              </li>
              <li className="mt-4 max-md:hidden">
                <a href={CONTACT.calendlyUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 font-medium">
                  <span className="link-line">Reservar una videollamada</span>
                  <Arrow direction="up-right" className="size-3.5" />
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Pie de página" className="grid grid-cols-3 gap-x-6 gap-y-10 max-md:hidden lg:col-span-7">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <h2 className="t-h4">{c.title}</h2>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline text-muted transition-colors hover:text-ink">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {/* En teléfono, solo las páginas: filas altas, cómodas de tocar */}
          <nav aria-label="Pie de página, móvil" className="border-t border-line-strong pt-3 md:hidden">
            <ul className="grid grid-cols-2 gap-x-6">
              {[...NAV_LINKS, { label: "Contacto", href: "/contacto" }, CLIENT_ACCESS].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex min-h-12 items-center font-medium">
                    {l.href === "/estudio" ? "Quiénes somos" : l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-line-strong pt-6 max-md:mt-3 max-md:flex-row max-md:flex-wrap max-md:items-center max-md:justify-between max-md:gap-y-0 max-md:pt-3 sm:flex-row sm:items-center sm:justify-between md:mt-28">
          <p className="t-small text-muted">© {new Date().getFullYear()} Potenaris</p>
          <ul className="flex gap-6 max-md:gap-5">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="t-small link-underline text-muted hover:text-ink max-md:inline-flex max-md:min-h-11 max-md:items-center">
                  {l.label}
                </Link>
              </li>
            ))}
            {/* Vuelve a abrir el aviso de cookies (solo donde hay analítica) */}
            <CookieSettingsLink className="t-small link-underline cursor-pointer text-muted hover:text-ink max-md:min-h-11" />
          </ul>
        </div>
      </div>
    </footer>
  );
}
