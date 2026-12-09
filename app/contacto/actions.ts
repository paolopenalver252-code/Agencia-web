"use server";

import { headers } from "next/headers";
import {
  INTERESTS,
  SECTORS,
  summarize,
  type ContactField,
  type ContactState,
  type ContactValues,
} from "@/lib/contact-schema";
import { CONTACT } from "@/lib/site";

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const PHONE_RE = /^[+()\d .-]{6,20}$/;

function text(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Campo de una línea: sin saltos ni caracteres de control (van al asunto y al resumen). */
function line(formData: FormData, key: string, max: number) {
  return text(formData, key, max)
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();
}

/** Campo multilínea: conserva los saltos, elimina el resto de caracteres de control. */
function multiline(formData: FormData, key: string, max: number) {
  return text(formData, key, max)
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "");
}

// Límite de envíos sin dependencias. En serverless vive en la memoria de cada
// instancia, así que es aproximado: frena ráfagas, no sustituye a un firewall.
const WINDOW_MS = 10 * 60_000;
const PER_IP = 5;
const GLOBAL = 60;
const hits = new Map<string, number[]>();
let globalHits: number[] = [];

function rateLimited(ip: string) {
  const now = Date.now();
  globalHits = globalHits.filter((t) => now - t < WINDOW_MS);
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (now - times[times.length - 1] > WINDOW_MS) hits.delete(key);
  }
  if (list.length > PER_IP) return true;
  // Solo cuentan para el total los envíos que pasan el límite por IP: una
  // única IP no puede agotar el cupo de todos.
  globalHits.push(now);
  return globalHits.length > GLOBAL;
}

/**
 * Envía la solicitud de contacto.
 *
 * Envío por email con la API de Resend (sin dependencias, vía fetch) cuando
 * existe RESEND_API_KEY. Variables opcionales:
 *  - CONTACT_TO_EMAIL: destino (por defecto, el email público del estudio)
 *  - CONTACT_FROM_EMAIL: remitente verificado en Resend
 *
 * Si el envío no está configurado o falla, la solicitud no se pierde: el
 * cliente recibe un resumen listo para enviarlo por email o WhatsApp con un
 * clic.
 */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Antispam: campo trampa invisible y tiempo de cumplimentación. El tiempo lo
  // mide el navegador con su reloj monótono (no depende de la hora del
  // sistema). Un envío sospechoso nunca recibe un falso «enviado»: se queda
  // sin envío automático y la persona conserva el envío por email o WhatsApp,
  // de modo que un falso positivo (p. ej. un autorrelleno) no pierde el mensaje.
  const trap = text(formData, "company_url", 200);
  const elapsed = Number(formData.get("elapsed_ms"));
  const suspicious = Boolean(trap) || !Number.isFinite(elapsed) || elapsed < 2500;

  const values: ContactValues = {
    name: line(formData, "name", 80),
    email: line(formData, "email", 120),
    phone: line(formData, "phone", 20),
    business: line(formData, "business", 120),
    sector: line(formData, "sector", 60),
    website: line(formData, "website", 200),
    interests: [
      ...new Set(
        formData
          .getAll("interests")
          .filter((v): v is string => typeof v === "string" && (INTERESTS as readonly string[]).includes(v))
      ),
    ],
    message: multiline(formData, "message", 2000),
    consent: formData.get("consent") === "on",
  };

  const errors: Partial<Record<ContactField, string>> = {};
  if (values.name.length < 2) errors.name = "Escribe tu nombre.";
  if (!EMAIL_RE.test(values.email)) errors.email = "Revisa el email: parece incompleto.";
  if (values.phone && !PHONE_RE.test(values.phone)) errors.phone = "Revisa el teléfono o déjalo en blanco.";
  if (values.business.length < 2) errors.business = "Indica el nombre de tu empresa o negocio.";
  if (values.sector && !(SECTORS as readonly string[]).includes(values.sector)) errors.sector = "Elige una opción de la lista.";
  if (!values.consent) errors.consent = "Necesitamos tu conformidad para poder responderte.";

  if (Object.keys(errors).length) {
    return { status: "invalid", errors, values };
  }

  const summary = summarize(values);
  const apiKey = process.env.RESEND_API_KEY;

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  if (suspicious || rateLimited(ip)) {
    return { status: "fallback", values, summary };
  }

  if (!apiKey) {
    console.warn("[contacto] RESEND_API_KEY no está definida: se ofrece el envío alternativo por email o WhatsApp.");
    return { status: "fallback", values, summary };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Potenaris <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || CONTACT.email],
        reply_to: values.email,
        subject: `Nueva solicitud de propuesta: ${values.business}`,
        text: summary,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      console.error("[contacto] Resend respondió", res.status, await res.text().catch(() => ""));
      return { status: "fallback", values, summary };
    }
  } catch (error) {
    console.error("[contacto] Error al enviar con Resend", error);
    return { status: "fallback", values, summary };
  }

  return { status: "success", name: values.name.split(" ")[0], email: values.email };
}
