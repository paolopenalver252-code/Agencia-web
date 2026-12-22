export const SITE_URL = "https://potenaris.com";
export const SITE_NAME = "Potenaris";
export const SITE_TAGLINE = "Diseño y desarrollo web y software para empresas";

export const CONTACT = {
  email: "potenaris@gmail.com",
  whatsappDisplay: "+34 640 10 67 10",
  whatsappNumber: "34640106710",
  calendlyUrl: "https://calendly.com/potenaris/new-meeting",
} as const;

export function whatsappHref(message?: string) {
  const base = `https://wa.me/${CONTACT.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoHref(subject?: string, body?: string) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${CONTACT.email}${query ? `?${query}` : ""}`;
}

/**
 * Página de proyectos: retirada por ahora (propietario, 2026-12-22). Con `true` vuelve entera: menú,
 * pie, sitemap, enlaces y la propia /proyectos, que mientras tanto redirige al inicio (next.config.ts).
 */
export const SHOW_PROJECTS: boolean = false;

export const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Servicios", href: "/servicios" },
  { label: "Software", href: "/software" },
  ...(SHOW_PROJECTS ? [{ label: "Proyectos", href: "/proyectos" }] : []),
  { label: "Método", href: "/metodo" },
  { label: "Potenaris", href: "/estudio" },
];

/**
 * Acceso de clientes. La autenticación vive en el portal (app.potenaris.com,
 * repositorio potenaris-crm): no crear aquí otra. Con NEXT_PUBLIC_APP_URL, el
 * botón lleva al portal y /acceso redirige a él; sin ella, o si no es una
 * dirección válida, se muestra el estado temporal de app/acceso. Se fija al
 * compilar: tras cambiarla en Vercel, Redeploy.
 */
const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "").trim().replace(/\/+$/, "");
/** Dirección del acceso real, o `null` si el portal todavía no está abierto. */
export const PORTAL_ACCESS = /^(https:\/\/[a-z0-9.-]+|http:\/\/localhost(:\d+)?)$/i.test(APP_URL) ? `${APP_URL}/acceso` : null;
export const CLIENT_ACCESS = { label: "Iniciar sesión", href: PORTAL_ACCESS ?? "/acceso" };

/** La acción principal: el mismo nombre en toda la web. */
export const PRIMARY_CTA = { label: "Solicitar propuesta", href: "/contacto" } as const;
