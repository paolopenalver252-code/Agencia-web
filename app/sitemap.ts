import type { MetadataRoute } from "next";
import { SHOW_PROJECTS, SITE_URL } from "@/lib/site";
import { PRODUCTS, productHref } from "@/lib/content/software";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-22");
  const routes: { path: string; priority: number; changeFrequency: "monthly" | "yearly" }[] = [
    { path: "", priority: 1, changeFrequency: "monthly" },
    { path: "/servicios", priority: 0.9, changeFrequency: "monthly" },
    { path: "/software", priority: 0.9, changeFrequency: "monthly" },
    ...(SHOW_PROJECTS ? [{ path: "/proyectos", priority: 0.8, changeFrequency: "monthly" as const }] : []),
    { path: "/metodo", priority: 0.7, changeFrequency: "yearly" },
    { path: "/estudio", priority: 0.7, changeFrequency: "yearly" },
    { path: "/contacto", priority: 0.9, changeFrequency: "yearly" },
    ...PRODUCTS.map((p) => ({ path: productHref(p), priority: 0.8, changeFrequency: "monthly" as const })),
  ];
  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
