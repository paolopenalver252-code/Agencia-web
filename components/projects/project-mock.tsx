import type { Project } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

/**
 * Maqueta de un proyecto conceptual, construida en HTML/CSS (sin imágenes):
 * nítida a cualquier tamaño y sin peso de descarga. Todas las medidas
 * internas usan unidades de contenedor (cqw), así la maqueta escala como
 * una imagen sin perder legibilidad.
 */

const SERIF = "ui-serif, Georgia, 'Times New Roman', serif";

function Art({ project }: { project: Project }) {
  const t = project.theme;

  if (project.slug === "fisioterapia") {
    return (
      <div className="flex h-full flex-col gap-[1.2cqw] rounded-[1.4cqw] p-[2.2cqw]" style={{ background: t.surface }}>
        <p className="font-medium" style={{ fontSize: "1.25cqw", color: t.muted }}>
          ¿Qué te pasa?
        </p>
        {["Dolor de espalda o cuello", "Lesión deportiva", "Recuperación postparto", "Problemas neurológicos"].map(
          (item, i) => (
            <div
              key={item}
              className="flex items-center justify-between rounded-[0.9cqw]"
              style={{
                padding: "1.15cqw 1.4cqw",
                background: i === 0 ? t.accent : t.bg,
                color: i === 0 ? t.onAccent : t.ink,
                fontSize: "1.3cqw",
              }}
            >
              <span>{item}</span>
              <span aria-hidden>→</span>
            </div>
          )
        )}
        <div className="mt-auto flex items-center gap-[0.8cqw]" style={{ fontSize: "1.05cqw", color: t.muted }}>
          <span className="inline-block rounded-full" style={{ width: "0.8cqw", height: "0.8cqw", background: t.accent }} />
          4 especialistas · Primera visita explicada
        </div>
      </div>
    );
  }

  if (project.slug === "asesoria") {
    return (
      <div className="flex h-full flex-col gap-[1cqw] rounded-[1.4cqw] p-[2.2cqw]" style={{ background: t.surface }}>
        <p className="font-medium" style={{ fontSize: "1.25cqw", color: t.muted }}>
          ¿Qué tipo de cliente eres?
        </p>
        {[
          ["Autónomo", "IVA, IRPF y cuota al día"],
          ["Pyme", "Contabilidad, nóminas y cierres"],
          ["Empresa nueva", "Constitución y primer año"],
        ].map(([title, sub], i) => (
          <div
            key={title}
            className="flex items-center justify-between rounded-[0.9cqw]"
            style={{
              padding: "1.05cqw 1.4cqw",
              background: i === 1 ? t.accent : t.bg,
              color: i === 1 ? t.onAccent : t.ink,
            }}
          >
            <span className="flex flex-col" style={{ gap: "0.2cqw" }}>
              <span style={{ fontSize: "1.3cqw", fontWeight: 500 }}>{title}</span>
              <span style={{ fontSize: "0.95cqw", opacity: 0.75 }}>{sub}</span>
            </span>
            <span aria-hidden style={{ fontSize: "1.3cqw" }}>
              →
            </span>
          </div>
        ))}
        <div
          className="mt-auto grid grid-cols-3 rounded-[0.9cqw]"
          style={{ background: t.bg, padding: "1cqw 1.2cqw", gap: "0.8cqw", fontSize: "0.95cqw", color: t.muted }}
        >
          {["Abr · IVA", "Jul · IRPF", "Oct · Cierre"].map((d) => (
            <span key={d} className="flex items-center" style={{ gap: "0.5cqw" }}>
              <span className="inline-block rounded-full" style={{ width: "0.6cqw", height: "0.6cqw", background: t.accent }} />
              {d}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (project.slug === "estetica") {
    return (
      <div className="relative h-full">
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            borderRadius: "20cqw 20cqw 1.4cqw 1.4cqw",
            background: `radial-gradient(120% 80% at 30% 20%, #fbf3ea 0%, ${t.surface} 55%, #d9c3ae 100%)`,
          }}
        >
          <div
            className="absolute rounded-full"
            style={{ width: "16cqw", height: "16cqw", left: "18%", top: "26%", background: "#f7e6d6", filter: "blur(1.5cqw)" }}
          />
        </div>
        <div
          className="absolute rounded-[1cqw] shadow-sm"
          style={{ left: "-8%", bottom: "9%", padding: "1.4cqw 1.7cqw", background: t.bg, color: t.ink, fontSize: "1.15cqw" }}
        >
          <p style={{ color: t.muted, fontSize: "0.95cqw" }}>Primer paso</p>
          <p style={{ fontFamily: SERIF, fontSize: "1.7cqw", marginTop: "0.3cqw" }}>Valoración previa</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full overflow-hidden rounded-[1.4cqw]" style={{ background: t.surface }}>
      <div
        className="absolute rounded-full"
        style={{ width: "13cqw", height: "13cqw", right: "16%", top: "14%", background: t.accent, opacity: 0.9 }}
      />
      <div
        className="absolute inset-x-[14%] bottom-0"
        style={{ height: "62%", borderRadius: "16cqw 16cqw 0 0", background: "#4a362c" }}
      />
      <p
        className="absolute inset-x-[18%] bottom-[12%] text-center"
        style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "1.6cqw", color: t.ink, lineHeight: 1.25 }}
      >
        «Primero escuchamos. Después tratamos.»
      </p>
    </div>
  );
}

function DesktopSite({ project }: { project: Project }) {
  const t = project.theme;
  const display = t.type === "serif" ? SERIF : undefined;
  return (
    <div className="flex h-full flex-col" style={{ background: t.bg, color: t.ink }}>
      <div className="flex items-center justify-between" style={{ padding: "2.2cqw 4cqw" }}>
        <span style={{ fontFamily: display, fontSize: "1.7cqw", fontWeight: display ? 600 : 500, letterSpacing: "-0.02em" }}>
          {project.brand}
        </span>
        <div className="flex items-center" style={{ gap: "2.4cqw", fontSize: "1.1cqw", color: t.muted }}>
          {project.mock.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
          <span
            className="rounded-full"
            style={{ padding: "0.7cqw 1.4cqw", background: t.accent, color: t.onAccent }}
          >
            {project.mock.cta}
          </span>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-[1.25fr_1fr]" style={{ gap: "3.5cqw", padding: "1.5cqw 4cqw 3.5cqw" }}>
        <div className="flex flex-col justify-center">
          <p style={{ fontSize: "0.95cqw", letterSpacing: "0.14em", textTransform: "uppercase", color: t.muted }}>
            {project.mock.eyebrow}
          </p>
          <p
            style={{
              fontFamily: display,
              fontSize: t.type === "serif" ? "4.4cqw" : "4cqw",
              lineHeight: 1.04,
              letterSpacing: t.type === "serif" ? "-0.02em" : "-0.04em",
              fontWeight: t.type === "serif" ? 400 : 500,
              marginTop: "1.4cqw",
            }}
          >
            {project.mock.headline}
          </p>
          <p style={{ fontSize: "1.35cqw", color: t.muted, marginTop: "1.6cqw", lineHeight: 1.45 }}>
            {project.mock.sub}
          </p>
          <div className="flex items-center" style={{ gap: "1.2cqw", marginTop: "2.4cqw" }}>
            <span
              className="rounded-full"
              style={{ padding: "1.05cqw 2cqw", background: t.accent, color: t.onAccent, fontSize: "1.2cqw" }}
            >
              {project.mock.cta}
            </span>
            <span style={{ fontSize: "1.2cqw", color: t.ink, borderBottom: `1px solid ${t.muted}` }}>
              Cómo trabajamos
            </span>
          </div>
        </div>
        <Art project={project} />
      </div>
    </div>
  );
}

function PhoneSite({ project }: { project: Project }) {
  const t = project.theme;
  const display = t.type === "serif" ? SERIF : undefined;
  return (
    <div className="flex h-full flex-col" style={{ background: t.bg, color: t.ink, padding: "5cqw 4.5cqw" }}>
      <div className="flex items-center justify-between">
        <span style={{ fontFamily: display, fontSize: "4.6cqw", fontWeight: display ? 600 : 500 }}>{project.brand.split(" ")[0]}</span>
        <span className="flex flex-col" style={{ gap: "1.2cqw" }}>
          <span style={{ width: "6cqw", height: "0.6cqw", background: t.ink }} />
          <span style={{ width: "6cqw", height: "0.6cqw", background: t.ink }} />
        </span>
      </div>
      <p
        style={{
          fontFamily: display,
          fontSize: "9.5cqw",
          lineHeight: 1.04,
          letterSpacing: t.type === "serif" ? "-0.02em" : "-0.045em",
          fontWeight: t.type === "serif" ? 400 : 500,
          marginTop: "14cqw",
        }}
      >
        {project.mock.headline}
      </p>
      <p style={{ fontSize: "3.6cqw", color: t.muted, marginTop: "5cqw", lineHeight: 1.45 }}>{project.mock.sub}</p>
      <div className="flex flex-wrap" style={{ gap: "2cqw", marginTop: "6cqw" }}>
        {project.mock.chips.map((c) => (
          <span
            key={c}
            className="rounded-full"
            style={{ padding: "1.6cqw 3.2cqw", border: `1px solid ${t.muted}`, fontSize: "3.1cqw", color: t.ink }}
          >
            {c}
          </span>
        ))}
      </div>
      <span
        className="mt-auto block rounded-full text-center"
        style={{ padding: "4cqw", background: t.accent, color: t.onAccent, fontSize: "3.8cqw" }}
      >
        {project.mock.cta}
      </span>
    </div>
  );
}

export function ProjectMock({
  project,
  withPhone = true,
  deferred = false,
  className,
}: {
  project: Project;
  withPhone?: boolean;
  /** Fuera del primer pantallazo: no se maqueta ni se pinta hasta acercarse. */
  deferred?: boolean;
  className?: string;
}) {
  const figure = (
    <figure
      role="img"
      aria-label={`Maqueta del proyecto conceptual ${project.brand} (${project.sector}), en ordenador y móvil.`}
      className={cn("relative select-none [container-type:inline-size]", withPhone && "pb-[6%] pr-[7%]", !(deferred && withPhone) && className)}
    >
      <div className="overflow-hidden rounded-[1.2cqw] bg-white shadow-[var(--shadow-device)] ring-1 ring-[#111827]/8">
        <div className="flex items-center gap-[0.7cqw] border-b border-[#e7edf3] px-[1.6cqw]" style={{ height: "3.4cqw" }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="rounded-full bg-[#d5dee8]" style={{ width: "0.9cqw", height: "0.9cqw" }} />
          ))}
          <span
            className="mx-auto rounded-full bg-[#f3f5f8] text-[#545e6c]"
            style={{ padding: "0.35cqw 2.4cqw", fontSize: "0.95cqw" }}
          >
            Proyecto conceptual · {project.brand}
          </span>
        </div>
        <div className="aspect-[16/9.4]">
          <DesktopSite project={project} />
        </div>
      </div>

      {withPhone && (
        <div
          className="absolute bottom-0 right-0 overflow-hidden rounded-[2.6cqw] bg-[#111827] p-[0.7cqw] shadow-[var(--shadow-device)] ring-1 ring-black/10"
          style={{ width: "24%" }}
        >
          <div className="aspect-[9/18.5] overflow-hidden rounded-[2cqw] [container-type:inline-size]">
            <PhoneSite project={project} />
          </div>
        </div>
      )}
    </figure>
  );

  if (!deferred || !withPhone) return figure;
  // content-visibility con el hueco exacto reservado: la maqueta con móvil
  // mide 0,6388 × su ancho (medido), así no hay saltos cuando se pinta.
  return (
    <div className={cn("[content-visibility:auto]", className)} style={{ aspectRatio: "1 / 0.6388" }}>
      {figure}
    </div>
  );
}
