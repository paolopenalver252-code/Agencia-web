import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProjectMock } from "@/components/projects/project-mock";
import { PROJECTS } from "@/lib/content/projects";

export const metadata: Metadata = { title: "Maquetas", robots: { index: false, follow: false } };

/**
 * Solo en desarrollo: lienzo del que `scripts/render-mocks.mjs` fotografía
 * las maquetas de proyecto (public/images/proyectos). En producción no existe.
 * Sin sombra de dispositivo: la imagen lleva transparencia y la sombra la
 * pone quien la muestra.
 */
export default function MaquetasPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="flex flex-col items-start gap-24 p-24 [&_*]:[--tw-shadow:0_0_#0000]">
      {PROJECTS.map((p) => (
        <div key={p.slug} id={`mock-${p.slug}`} className="w-[1280px]">
          <ProjectMock project={p} />
        </div>
      ))}
    </div>
  );
}
