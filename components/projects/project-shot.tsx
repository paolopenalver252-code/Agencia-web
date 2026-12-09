import { ViewTransition } from "react";
import Image from "next/image";
import type { Project } from "@/lib/content/projects";
import { cn } from "@/lib/utils";
import fisioterapia from "@/public/images/proyectos/fisioterapia.webp";
import estetica from "@/public/images/proyectos/estetica.webp";
import osteopatia from "@/public/images/proyectos/osteopatia.webp";
import asesoria from "@/public/images/proyectos/asesoria.webp";

/**
 * Maqueta de proyecto como imagen (ordenador + móvil, con transparencia).
 * Se genera desde el HTML de `project-mock.tsx` con `scripts/render-mocks.mjs`:
 * misma nitidez, mucho menos DOM. Comparte nombre de transición entre la
 * lista y la página del caso: al abrir un caso, la maqueta viaja a su sitio.
 */
const SHOTS = { fisioterapia, estetica, osteopatia, asesoria } as const;

export function ProjectShot({
  project,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  preload = false,
  className,
}: {
  project: Project;
  sizes?: string;
  /** Solo para la maqueta del primer pantallazo de un caso */
  preload?: boolean;
  className?: string;
}) {
  const src = SHOTS[project.slug as keyof typeof SHOTS];
  return (
    <ViewTransition name={`maqueta-${project.slug}`} share="morph" default="none">
      <Image
        src={src}
        alt={`Maqueta del proyecto conceptual ${project.brand} (${project.sector}), en ordenador y móvil.`}
        sizes={sizes}
        quality={85}
        {...(preload ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
        className={cn("h-auto w-full select-none", className)}
      />
    </ViewTransition>
  );
}
