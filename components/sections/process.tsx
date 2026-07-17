"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Search, Layers, Cog, LineChart } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Glow } from "@/components/effects/glow";
import { PulseConnector } from "@/components/ui/pulse-connector";
import { revealUp, EASE_SIGNATURE, SPRING_LIGHT, SPRING_MEDIUM, SPRING_HEAVY } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useParallaxLayer } from "@/lib/gsap-scene";
import { cn } from "@/lib/utils";

function activateIcon(el: HTMLElement, reducedMotion: boolean, delay: number) {
  if (reducedMotion) {
    return gsap.set(el, { borderColor: "var(--color-border-accent)", boxShadow: "0 0 24px -6px rgba(79,209,224,0.5)" });
  }
  return gsap.fromTo(
    el,
    { borderColor: "var(--color-border)", boxShadow: "0 0 0 rgba(79,209,224,0)" },
    {
      borderColor: "var(--color-border-accent)",
      boxShadow: "0 0 24px -6px rgba(79,209,224,0.5)",
      duration: 0.9,
      delay,
      ease: EASE_SIGNATURE,
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    }
  );
}

const STEPS = [
  {
    n: "01",
    icon: Search,
    title: "Diagnóstico",
    text: "Auditamos su presencia digital actual y detectamos exactamente qué le está costando reservas.",
    offset: "md:mt-0",
  },
  {
    n: "02",
    icon: Layers,
    title: "Diseño del sistema",
    text: "Diseñamos el sistema que su clínica necesita: presencia, automatización, o ambas combinadas.",
    offset: "md:mt-20",
  },
  {
    n: "03",
    icon: Cog,
    title: "Implementación",
    text: "Construimos e integramos cada pieza sin interrumpir su actividad diaria ni su agenda.",
    offset: "md:mt-6",
  },
  {
    n: "04",
    icon: LineChart,
    title: "Crecimiento continuo",
    text: "Medimos resultados reales, ajustamos la estrategia y escalamos el sistema mes a mes.",
    offset: "md:mt-28",
  },
];

export function Process() {
  const ref = useRef<HTMLElement>(null);

  // Each ghost numeral drifts at its own speed — literal slow/medium/fast
  // depth layers, so the columns never feel like one flat plane.
  const numeral0Ref = useRef<HTMLSpanElement>(null);
  const numeral1Ref = useRef<HTMLSpanElement>(null);
  const numeral2Ref = useRef<HTMLSpanElement>(null);
  const numeral3Ref = useRef<HTMLSpanElement>(null);
  const numeralRefs = [numeral0Ref, numeral1Ref, numeral2Ref, numeral3Ref];

  useParallaxLayer(ref, numeral0Ref, 30, SPRING_LIGHT);
  useParallaxLayer(ref, numeral1Ref, 90, SPRING_HEAVY);
  useParallaxLayer(ref, numeral2Ref, 55, SPRING_MEDIUM);
  useParallaxLayer(ref, numeral3Ref, 110, SPRING_HEAVY);

  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!gridRef.current) return;
      gridRef.current.querySelectorAll<HTMLElement>("[data-reveal-card]").forEach((card, i) => {
        revealUp(card, { delay: i * 0.05, reducedMotion });
      });
      gridRef.current.querySelectorAll<HTMLElement>("[data-reveal-icon]").forEach((icon, i) => {
        activateIcon(icon, reducedMotion, i * 0.05 + 0.3);
      });
    },
    { dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={ref}
      id="proceso"
      className="relative flex flex-col justify-center overflow-hidden py-32 md:py-48 lg:min-h-[100vh]"
    >
      <Glow position="bottom-left" size="md" tone="faint" />
      <Container className="flex flex-col gap-24 md:gap-32">
        <SectionHeading
          align="center"
          size="lg"
          eyebrow="Cómo trabajamos"
          title="Un proceso claro. Nunca una caja negra."
          description="Cada etapa tiene un objetivo concreto y un entregable visible. Usted siempre sabe en qué punto del sistema se encuentra."
          className="mx-auto"
        />

        <div ref={gridRef} className="grid grid-cols-1 gap-x-10 gap-y-20 md:grid-cols-4">
          {STEPS.map((step, i) => (
            <div
              key={step.n}
              data-reveal-card
              className={cn("group relative flex flex-col gap-6", step.offset)}
            >
              <span
                ref={numeralRefs[i]}
                aria-hidden
                className="font-display pointer-events-none absolute -top-16 -left-2 select-none text-[128px] leading-none text-transparent opacity-80 [-webkit-text-stroke:1px_var(--color-border-strong)] md:text-[150px]"
              >
                {step.n}
              </span>

              <div className="relative flex flex-col gap-5 pt-20 md:pt-24">
                <span
                  data-reveal-icon
                  className="flex size-12 items-center justify-center rounded-2xl border bg-surface-900/60 text-accent-400 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1"
                >
                  <step.icon className="size-5" />
                </span>
                <h3 className="font-display text-[22px] text-fg">{step.title}</h3>
                <p className="max-w-[30ch] text-[15px] leading-[1.75] text-fg-muted">
                  {step.text}
                </p>
              </div>

              {i < STEPS.length - 1 && (
                <div className="absolute right-[-25px] top-[112px] hidden md:block">
                  <PulseConnector length={40} delay={i * 0.3} />
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
