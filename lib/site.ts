export const SITE_URL = "https://potenaris.com";
export const SITE_NAME = "Potenaris";
export const SITE_TAGLINE = "Diseño y desarrollo web para empresas";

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

export const NAV_LINKS = [
  { label: "Servicios", href: "/servicios" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Método", href: "/metodo" },
  { label: "Potenaris", href: "/estudio" },
] as const;

/** La acción principal: el mismo nombre en toda la web. */
export const PRIMARY_CTA = { label: "Solicitar propuesta", href: "/contacto" } as const;
