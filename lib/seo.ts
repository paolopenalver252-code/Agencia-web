import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

/**
 * Metadatos por página. Next fusiona `openGraph` y `twitter` de forma
 * superficial: si una página los define, sustituyen por completo a los del
 * layout (incluida la imagen). Este helper los rellena siempre enteros.
 */
const OG_ALT = "Potenaris — Tu empresa, a la altura de lo que ofrece. Diseño y desarrollo web para empresas.";

export const OG_BASE = {
  siteName: SITE_NAME,
  locale: "es_ES",
  type: "website",
  images: [{ url: "/opengraph-image", width: 1200, height: 630, type: "image/png", alt: OG_ALT }],
} satisfies Metadata["openGraph"];

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const full = `${title} · ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...OG_BASE, title: full, description, url: path },
    twitter: {
      card: "summary_large_image",
      title: full,
      description,
      images: [{ url: "/twitter-image", alt: OG_ALT }],
    },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}
