import Link from "next/link";
import { SectionHead } from "@/components/sections/section-head";
import { Arrow } from "@/components/ui/arrow";
import { PointerGlow } from "@/components/ui/pointer-glow";
import { REASONS } from "@/lib/content/method";

type IconId = (typeof REASONS)[number]["icon"];

/** Iconos de trazo fino, uno por compromiso. Decorativos. */
const ICONS: Record<IconId, React.ReactNode> = {
  propuesta: (
    <>
      <path d="M7 3.5h7l4 4v13H7z" />
      <path d="M14 3.5v4h4" />
      <path d="m9.6 14.2 1.9 1.9 3.3-3.8" />
    </>
  ),
  trato: (
    <>
      <path d="M4.5 5.5h15v10h-7.6l-4.1 3.4v-3.4H4.5z" />
      <path d="M8.5 9.4h7M8.5 12.2h4.2" />
    </>
  ),
  diseno: (
    <>
      <path d="m5 19 1-4.2L16.4 4.4l3.2 3.2L9.2 18z" />
      <path d="m14.2 6.6 3.2 3.2M5 19l4.2-1" />
    </>
  ),
  tecnologia: (
    <>
      <path d="m8.4 8-4 4 4 4M15.6 8l4 4-4 4" />
      <path d="m13.4 5.5-2.8 13" />
    </>
  ),
  propiedad: (
    <>
      <circle cx="8" cy="15.5" r="3.6" />
      <path d="m10.6 12.9 8.4-8.4M15.6 7.9l2.4 2.4" />
    </>
  ),
  promesas: (
    <>
      <path d="M12 3.5 5.2 6v5.4c0 4.2 2.7 7.4 6.8 9.1 4.1-1.7 6.8-4.9 6.8-9.1V6z" />
      <path d="m9.1 12.1 2.1 2.1 3.7-4" />
    </>
  ),
};

/**
 * Por qué Potenaris: compromisos que se pueden comprobar en la propuesta y
 * en el proyecto, no cifras. Una sola pieza: rejilla de seis celdas separadas
 * por líneas finas, cada una con su icono, su número y dónde se comprueba.
 * Con ratón, una luz azul sigue al cursor: enciende las líneas cercanas y deja
 * un velo muy leve sobre las celdas (PointerGlow; nada en táctil).
 */
export function Reasons() {
  const total = String(REASONS.length).padStart(2, "0");
  return (
    <section aria-labelledby="razones-title" className="section-y border-t border-line bg-surface">
      <div className="shell">
        <SectionHead
          eyebrow="Por qué Potenaris"
          id="razones-title"
          title="Compromisos que puedes comprobar."
          lead="No publicamos cifras ni testimonios que no podamos demostrar. Esto es lo que sí puedes verificar desde la primera conversación."
        />

        <PointerGlow className="relative isolate mt-12 overflow-hidden rounded-[var(--radius-stage)] border border-line bg-line md:mt-16">
          {/* Bajo las celdas: solo se ve por las líneas de 1 px que las separan */}
          <span
            aria-hidden
            className="glow size-[30rem] bg-[radial-gradient(closest-side,rgb(23_61_99/0.85),rgb(23_61_99/0.25)_45%,transparent)]"
          />
          <ul className="relative grid grid-cols-1 gap-px md:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r, i) => (
              <li key={r.title} className="group bg-surface">
                <div
                  data-reveal
                  style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as React.CSSProperties}
                  className="flex h-full flex-col p-7 sm:p-9 lg:p-10"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
                      <svg
                        aria-hidden
                        viewBox="0 0 24 24"
                        className="size-[1.375rem]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {ICONS[r.icon]}
                      </svg>
                    </span>
                    <span aria-hidden className="t-xs pt-1 font-semibold tabular-nums text-brand">
                      {String(i + 1).padStart(2, "0")}
                      <span className="font-medium text-muted/60"> / {total}</span>
                    </span>
                  </div>
                  <h3 className="t-h3 mt-8">{r.title}</h3>
                  <p className="mt-2 max-w-[38ch] text-muted">{r.text}</p>
                  {/* Dónde se comprueba: al pie de la celda, alineado en toda la fila */}
                  <div className="mt-auto pt-8">
                    <p className="flex items-start gap-3 border-t border-line pt-5">
                      <span
                        aria-hidden
                        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-tint text-success"
                      >
                        <svg viewBox="0 0 16 16" className="size-3" fill="none">
                          <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>
                        <span className="t-label block text-muted">Lo compruebas</span>
                        <span className="t-small mt-1 block font-medium text-ink">{r.proof}</span>
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {/* Sobre las celdas: un velo azul muy leve alrededor del cursor */}
          <span
            aria-hidden
            className="glow size-[26rem] bg-[radial-gradient(closest-side,rgb(23_61_99/0.05),transparent)]"
          />
        </PointerGlow>

        <p className="t-small mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
          Esta web también la hemos diseñado y desarrollado nosotros.
          <Link href="/estudio" className="group inline-flex items-center gap-1.5 font-medium text-brand">
            <span className="link-underline">Conoce Potenaris</span>
            <Arrow className="arrow-nudge size-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
