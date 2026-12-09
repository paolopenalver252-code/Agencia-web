import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { PROJECTS } from "@/lib/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-10-10");
  const routes: { path: string; priority: number; changeFrequency: "monthly" | "yearly" }[] = [
    { path: "", priority: 1, changeFrequency: "monthly" },
    { path: "/servicios", priority: 0.9, changeFrequency: "monthly" },
    { path: "/proyectos", priority: 0.8, changeFrequency: "monthly" },
    { path: "/metodo", priority: 0.7, changeFrequency: "yearly" },
    { path: "/estudio", priority: 0.7, changeFrequency: "yearly" },
    { path: "/contacto", priority: 0.9, changeFrequency: "yearly" },
    ...PROJECTS.map((p) => ({ path: `/proyectos/${p.slug}`, priority: 0.6, changeFrequency: "yearly" as const })),
  ];
  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
