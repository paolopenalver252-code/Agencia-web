import { Eyebrow } from "@/components/ui/eyebrow";
import { ManifestoText } from "@/components/ui/manifesto-text";
import { CountUp } from "@/components/ui/count-up";
import { STEPS } from "@/lib/content/method";
import { SERVICES } from "@/lib/content/services";

const MANIFESTO =
  "Una web no es un folleto. Es el lugar donde un cliente decide si te escribe. Por eso empezamos por entender qué ofreces, lo explicamos con claridad y hacemos fácil el siguiente paso.";

/**
 * Datos del propio proceso, no métricas de resultados: todos se derivan del
 * contenido (pasos, aprobaciones, servicios) o son compromisos de trabajo.
 */
const FACTS = [
  { value: STEPS.length, label: "pasos definidos, de la primera conversación a la entrega", short: "pasos definidos" },
  { value: STEPS.filter((s) => s.approval).length, label: "momentos en los que nada avanza sin tu aprobación", short: "aprobaciones tuyas" },
  { value: 1, label: "interlocutor: quien diseña y desarrolla tu web", short: "interlocutor" },
  { value: SERVICES.length, label: "servicios que se contratan por separado o juntos", short: "servicios" },
];

/** Enfoque: manifiesto que se ilumina al leerlo y los datos del proceso. */
export function Approach() {
  return (
    <section aria-labelledby="enfoque-title" className="section-y bg-surface">
      <div className="shell">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <Eyebrow>Enfoque</Eyebrow>
            <h2 id="enfoque-title" className="sr-only">
              Nuestro enfoque
            </h2>
          </div>
          <ManifestoText
            data-line="manifesto"
            text={MANIFESTO}
            className="t-statement text-[clamp(1.75rem,1.2rem+2.1vw,3.125rem)] text-ink lg:col-span-9"
          />
        </div>

        <dl data-line="facts" className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10 max-md:mt-12 max-md:gap-y-8 max-md:pt-8 md:mt-28 lg:grid-cols-4 lg:gap-x-10">
          {FACTS.map((f, i) => (
            <div key={f.label} data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}>
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <CountUp
                  value={f.value}
                  className="t-display block text-[clamp(3.5rem,2.4rem+3.6vw,5.5rem)] leading-none text-brand tabular-nums"
                />
                {/* En teléfono, el dato con su nombre y nada más */}
                <span aria-hidden className="mt-4 block max-w-[24ch] text-muted max-md:hidden">
                  {f.label}
                </span>
                <span aria-hidden className="mt-2 block text-muted md:hidden">
                  {f.short}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
