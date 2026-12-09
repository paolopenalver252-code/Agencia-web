import type { Project } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

/** Rótulo de tipo de proyecto. Hoy todos son conceptos; un cliente real llevaría otro. */
export function ProjectKind({ project, tone = "light" }: { project: Project; tone?: "light" | "dark" }) {
  return (
    <span
      className={cn(
        "tag border",
        tone === "light" ? "border-line-strong bg-surface text-ink-soft" : "border-white/15 bg-white/5 text-white/80"
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", tone === "light" ? "bg-muted" : "bg-white/60")} />
      {project.kind === "concepto" ? "Proyecto conceptual" : "Cliente"}
    </span>
  );
}
