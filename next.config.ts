import path from "node:path";
import type { NextConfig } from "next";
import { PORTAL_ACCESS, SHOW_PROJECTS } from "./lib/site";

// CSP en modo informe: todo es del propio dominio (next/font autoaloja las
// fuentes; no hay iframes de terceros) salvo PostHog, la analítica con
// consentimiento (lib/analytics.ts): envía a su servidor de la UE y puede cargar
// su configuración desde su CDN; su guía pide *.posthog.com en script-src y
// connect-src porque sus subdominios cambian. Next inyecta
// scripts en línea, por eso 'unsafe-inline' (un nonce obligaría a renderizar
// todo en dinámico). Cuando el QA confirme que no hay violaciones, puede
// pasarse a "Content-Security-Policy".
const isDev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://*.posthog.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://*.posthog.com${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// Las variables de PostHog se fijan al compilar: si en la compilación de
// producción de Vercel faltan o están cruzadas, la web funciona pero sin aviso
// de cookies ni analítica, sin ningún error. Lo avisa el registro de la
// compilación (sin mostrar los valores). Mismas reglas que lib/analytics.ts.
if (process.env.VERCEL_ENV === "production") {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() ?? "";
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() ?? "";
  const problems = [
    !/^phc_[\w-]+$/.test(token) &&
      `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ${token ? "no es un token de proyecto (phc_…)" : "no está definida"}`,
    !/^https:\/\/eu\.(i\.)?posthog\.com\/?$/.test(host) &&
      `NEXT_PUBLIC_POSTHOG_HOST ${host ? "no es https://eu.i.posthog.com" : "no está definida"}`,
  ].filter(Boolean);
  if (problems.length) {
    console.warn(`\n⚠ PostHog desactivado (sin aviso de cookies ni analítica): ${problems.join("; ")}.\n`);
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // 75 por defecto; 85 para las maquetas de proyecto (texto de interfaz nítido).
    qualities: [75, 85],
  },
  experimental: {
    // El formulario de contacto ocupa unos pocos KB.
    serverActions: { bodySizeLimit: "64kb" },
  },
  // Raíz explícita: en desarrollo Turbopack llegó a inferir `app/` como raíz
  // y dejaba de compilar ("couldn't find the Next.js package").
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      // "Nosotros" pasó a llamarse "Estudio".
      { source: "/nosotros", destination: "/estudio", permanent: true },
      // Casos conceptuales retirados (2026-12-22): los trabajos están en /proyectos.
      { source: "/proyectos/:slug(fisioterapia|estetica|osteopatia|asesoria)", destination: "/proyectos", permanent: true },
      // Proyectos, retirada por ahora: redirección temporal, para que los buscadores no la den por perdida
      ...(SHOW_PROJECTS ? [] : [{ source: "/proyectos", destination: "/", permanent: false }]),
      // Con el portal abierto, el estado temporal de /acceso deja paso al acceso real
      ...(PORTAL_ACCESS ? [{ source: "/acceso", destination: PORTAL_ACCESS, permanent: false }] : []),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy-Report-Only", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
