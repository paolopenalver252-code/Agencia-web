/** Definición compartida (cliente y servidor) del formulario de contacto. */

export const SECTORS = [
  "Inmobiliaria",
  "Salud y bienestar",
  "Estética",
  "Asesoría, consultoría o despacho profesional",
  "Negocio local",
  "Empresa de servicios",
  "Otro sector",
] as const;

export const INTERESTS = [
  "Web nueva",
  "Rediseño web",
  "Presencia en Google",
  "Reservas, formularios o automatizaciones",
  "Potenaris CRM",
  "Todavía no lo tengo claro",
] as const;

export type ContactField =
  | "name"
  | "email"
  | "phone"
  | "business"
  | "sector"
  | "website"
  | "interests"
  | "message"
  | "consent";

export type ContactValues = {
  name: string;
  email: string;
  phone: string;
  business: string;
  sector: string;
  website: string;
  interests: string[];
  message: string;
  consent: boolean;
};

export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<ContactField, string>>; values: ContactValues }
  | { status: "success"; name: string; email: string }
  | { status: "fallback"; values: ContactValues; summary: string };

export const EMPTY_VALUES: ContactValues = {
  name: "",
  email: "",
  phone: "",
  business: "",
  sector: "",
  website: "",
  interests: [],
  message: "",
  consent: false,
};

/** Texto plano con la solicitud: cuerpo del email y del mensaje alternativo. */
export function summarize(v: ContactValues) {
  return [
    "Solicitud de propuesta — potenaris.com",
    "",
    `Nombre: ${v.name}`,
    `Email: ${v.email}`,
    v.phone && `Teléfono: ${v.phone}`,
    `Empresa: ${v.business}`,
    v.sector && `Sector: ${v.sector}`,
    v.website && `Web actual: ${v.website}`,
    v.interests.length ? `Le interesa: ${v.interests.join(", ")}` : "",
    v.message && `\nMensaje:\n${v.message}`,
  ]
    .filter(Boolean)
    .join("\n");
}
