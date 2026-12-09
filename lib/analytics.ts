import { SITE_URL } from "@/lib/site";

/**
 * Analítica con PostHog (servidor de la UE), siempre con consentimiento previo.
 *
 * - Nada se carga ni se envía antes de que el visitante acepte en el aviso de
 *   cookies (`CookieConsent`): `posthog-js` se importa en diferido al aceptar,
 *   o al cargar la página si ya aceptó antes. Si rechaza, no se carga nunca.
 * - Solo en producción, con las variables definidas, y en el dominio de la web
 *   (`SITE_URL`, con o sin www): quedan fuera `next dev`, `next start` en local
 *   y las previews de Vercel.
 * - Visitas, páginas vistas (también al navegar dentro de la web), duración de
 *   la sesión (salida de página), origen del tráfico y dispositivo los registra
 *   PostHog por su cuenta. Sin autocaptura, sin grabaciones de sesión, sin
 *   encuestas y sin perfiles: solo esas páginas vistas y los eventos de `track`.
 * - Los eventos propios no llevan datos personales: nunca el contenido de un
 *   formulario ni las URL de WhatsApp o email (pueden llevar el mensaje).
 */

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

/**
 * Variables bien puestas: un token de proyecto (`phc_…`) y el servidor de la UE
 * de PostHog (el que promete la política de privacidad). Si faltan o están
 * cruzadas (ocurrió: el token en la variable del host), la analítica no se
 * activa, en vez de pedir consentimiento para enviar a una dirección que no es.
 * La compilación de producción en Vercel avisa de lo mismo (next.config.ts).
 */
const CONFIGURED =
  !!TOKEN && /^phc_[\w-]+$/.test(TOKEN) && !!HOST && /^https:\/\/eu\.(i\.)?posthog\.com\/?$/.test(HOST);

const SITE_HOST = new URL(SITE_URL).hostname;

/** Si la analítica funciona en esta página (producción, variables y dominio). */
export function analyticsAvailable(): boolean {
  if (process.env.NODE_ENV !== "production" || !CONFIGURED) return false;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === SITE_HOST || host === `www.${SITE_HOST}`;
}

/* ---------- Consentimiento ---------- */

export type Consent = "granted" | "denied";

const CONSENT_KEY = "potenaris-consent";
/** Evento en `document` cuando cambia el consentimiento o se pide el aviso. */
export const CONSENT_EVENT = "potenaris:consent";

/** La elección de esta página, por si el navegador no deja guardarla. */
let pageConsent: Consent | null = null;

/** La elección guardada en este navegador, o null si aún no ha elegido. */
export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    const value = raw ? (JSON.parse(raw) as { value?: unknown }).value : null;
    if (value === "granted" || value === "denied") return value;
  } catch {
    // Sin almacenamiento: vale la elección de esta página.
  }
  return pageConsent;
}

/** Guarda la elección y arranca o detiene la analítica en el acto. */
export function setConsent(value: Consent) {
  pageConsent = value;
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ value, at: new Date().toISOString() }));
  } catch {
    // Sin almacenamiento: la elección vale para esta página.
  }
  if (value === "granted") void startAnalytics(value);
  else stopAnalytics();
  document.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { open: false } }));
}

/** Vuelve a mostrar el aviso (enlace «Cookies» del pie). */
export function openConsent() {
  document.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { open: true } }));
}

/* ---------- PostHog ---------- */

type PostHog = (typeof import("posthog-js"))["default"];

let client: PostHog | null = null;
let loading: Promise<void> | null = null;
let readyQueue: Array<() => void> = [];

function isCapturing() {
  return client !== null && getConsent() === "granted" && !client.has_opted_out_capturing();
}

/**
 * Arranca PostHog si el visitante ha aceptado (lo llama `instrumentation-client.ts`
 * al cargar y `setConsent` al aceptar). Sin consentimiento no hace nada.
 */
export function startAnalytics(consent: Consent | null = getConsent()): Promise<void> {
  if (consent !== "granted" || !analyticsAvailable()) return Promise.resolve();
  if (client) {
    // Había retirado el consentimiento en esta misma página y lo vuelve a dar.
    if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false });
    flushReady();
    return Promise.resolve();
  }
  loading ??= import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(TOKEN!, {
        api_host: HOST,
        defaults: "2026-08-30",
        // Solo páginas vistas (con su salida, para la duración) y nuestros eventos:
        // sin autocaptura no hay clics duplicados ni textos de la página o de los formularios.
        autocapture: false,
        rageclick: false,
        capture_dead_clicks: false,
        capture_heatmaps: false,
        capture_exceptions: false,
        capture_performance: false,
        // Grabaciones de sesión desactivadas (se pueden activar más adelante aquí).
        disable_session_recording: true,
        disable_surveys: true,
        disable_product_tours: true,
        disable_conversations: true,
        // Sin feature flags: ni la petición /flags ni configuración remota que active
        // funciones por su cuenta.
        advanced_disable_flags: true,
        // Visitantes anónimos: nunca se identifican ni se crean perfiles.
        person_profiles: "identified_only",
        // Quita de las URL los identificadores publicitarios (gclid, fbclid…).
        mask_personal_data_properties: true,
      });
      client = posthog;
      document.addEventListener("click", onClick, { capture: true, passive: true });
      flushReady();
    })
    .catch(() => {
      loading = null;
    });
  return loading;
}

function stopAnalytics() {
  // La marca de exclusión de PostHog (__ph_opt_in_out_…) se queda: es la que
  // lo mantiene parado si sigue cargado en esta página.
  client?.opt_out_capturing();
  // Borra lo que PostHog guardó en este navegador (identificador anónimo y sesión).
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("ph_")) localStorage.removeItem(key);
    }
  } catch {
    // Sin almacenamiento, nada que borrar.
  }
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name.startsWith("ph_")) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${SITE_HOST}`;
  }
}

function flushReady() {
  const queue = readyQueue;
  readyQueue = [];
  queue.forEach((fn) => fn());
}

/**
 * Llama a `fn` cuando la analítica está en marcha: enseguida si ya lo está o,
 * si el visitante acepta más tarde en esta página, entonces (como la página
 * vista, que PostHog registra al arrancar). Devuelve la cancelación.
 */
export function onAnalyticsReady(fn: () => void): () => void {
  if (isCapturing()) {
    fn();
    return () => {};
  }
  readyQueue.push(fn);
  return () => {
    readyQueue = readyQueue.filter((f) => f !== fn);
  };
}

/* ---------- Eventos ---------- */

type Properties = Record<string, string | number | boolean>;

type Events = {
  /** Clic en un enlace a WhatsApp. */
  whatsapp_clicked: { placement: string };
  /** Clic en una vía de contacto: el formulario, el email, el teléfono o una videollamada. */
  contact_clicked: { channel: "form" | "email" | "phone" | "videollamada"; placement: string; label: string };
  /** Un proyecto a la vista: su página o su ficha en el carrusel de la portada. */
  project_viewed: { project: string; source: "case_page" | "home_carousel"; kind: string };
  /** Formulario de contacto enviado correctamente (sin ningún dato del formulario). */
  contact_form_submitted: { form: "contacto" };
};

/** Envía un evento propio. Sin consentimiento (o fuera de producción) no hace nada. */
export function track<E extends keyof Events>(event: E, properties: Events[E]) {
  if (!isCapturing()) return;
  client!.capture(event, properties as Properties);
}

/**
 * Dónde está el enlace: un `data-placement` explícito, el menú móvil, la
 * cabecera, el pie o la sección de la página (su `aria-labelledby` o su id).
 */
function placementOf(el: Element): string {
  const marked = el.closest("[data-placement]")?.getAttribute("data-placement");
  if (marked) return marked;
  if (el.closest('[aria-label="Menú móvil"], [role="dialog"]')) return "menu_movil";
  if (el.closest("header")) return "cabecera";
  if (el.closest("footer")) return "pie";
  const section = el.closest("section");
  return section?.getAttribute("aria-labelledby") || section?.id || "pagina";
}

/**
 * Clics en WhatsApp y en las vías de contacto de toda la web, con un solo
 * oyente: no hace falta tocar cada botón. Solo guarda el canal, el sitio y el
 * texto del enlace (textos de la web), nunca la URL: las de WhatsApp y email
 * del formulario llevan el mensaje del visitante.
 */
function onClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  let url: URL;
  try {
    url = new URL(link.href);
  } catch {
    return;
  }
  const placement = placementOf(link);
  const label = (link.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);

  if (url.hostname === "wa.me" || url.hostname.endsWith("whatsapp.com")) {
    track("whatsapp_clicked", { placement });
  } else if (url.protocol === "mailto:") {
    track("contact_clicked", { channel: "email", placement, label });
  } else if (url.protocol === "tel:") {
    track("contact_clicked", { channel: "phone", placement, label });
  } else if (url.hostname.endsWith("calendly.com")) {
    track("contact_clicked", { channel: "videollamada", placement, label });
  } else if (url.origin === window.location.origin && url.pathname === "/contacto") {
    track("contact_clicked", { channel: "form", placement, label });
  }
}
