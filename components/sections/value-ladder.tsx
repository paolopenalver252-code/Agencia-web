"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Glow } from "@/components/effects/glow";
import { revealUp, staggerReveal, SPRING_MEDIUM } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { SERVICE_LEVELS } from "@/lib/services";
import { cn } from "@/lib/utils";
import { useRef } from "react";

// Four fixed thresholds evenly spaced along the rail — each node "wakes up"
// as the scroll-driven light reaches it.
const ACTIVATION_THRESHOLDS: [number, number][] = [
  [0.03, 0.14],
  [0.28, 0.39],
  [0.53, 0.64],
  [0.78, 0.89],
];

function CardOrPlain({
  featured,
  children,
}: {
  featured?: boolean;
  children: React.ReactNode;
}) {
  if (featured) {
    return (
      <SpotlightCard tilt className="bg-noise grid grid-cols-1 gap-8 rounded-3xl border-border-accent p-8 shadow-[var(--shadow-ambient)] lg:grid-cols-[1.1fr_1fr] lg:p-10">
        {children}
      </SpotlightCard>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-8 rounded-3xl border border-transparent p-8 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-border-accent lg:grid-cols-[1.1fr_1fr] lg:p-10">
      {children}
    </div>
  );
}

export function ValueLadder() {
  const railRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const activationRefs = [
    useRef<HTMLSpanElement>(null),
    useRef<HTMLSpanElement>(null),
    useRef<HTMLSpanElement>(null),
    useRef<HTMLSpanElement>(null),
  ];
  const ctaRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (railRef.current) {
        railRef.current.querySelectorAll<HTMLElement>("[data-reveal-level]").forEach((el) => {
          revealUp(el, { reducedMotion });
        });
      }
      if (ctaRef.current) {
        staggerReveal(ctaRef.current, ctaRef.current.querySelectorAll("[data-reveal]"), {
          reducedMotion,
        });
      }
    },
    { dependencies: [reducedMotion] }
  );

  // Rail fill + node activations share one scroll-driven timeline so they
  // stay perfectly in sync — the fill's scaleY and each ring's opacity are
  // both just positions within the same 0..1 progress, matching Framer's
  // single shared railProgress value feeding both.
  useGSAP(
    () => {
      if (!railRef.current || !railFillRef.current) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: railRef.current,
          start: "top center",
          end: "bottom center",
          // Framer's reduced-motion path here doesn't disable the tie to
          // scroll, it just removes the spring lag — scrub:true is GSAP's
          // "follow scroll immediately, no smoothing" equivalent.
          scrub: reducedMotion ? true : SPRING_MEDIUM.scrub,
        },
      });
      tl.fromTo(railFillRef.current, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 1 }, 0);
      activationRefs.forEach((elRef, i) => {
        if (!elRef.current) return;
        const [t0, t1] = ACTIVATION_THRESHOLDS[i];
        tl.fromTo(elRef.current, { opacity: 0 }, { opacity: 1, ease: "none", duration: t1 - t0 }, t0);
      });
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { dependencies: [reducedMotion] }
  );

  return (
    <section id="sistema" className="relative overflow-hidden py-32 md:py-48">
      <Glow position="top-right" size="lg" />
      <Container className="flex flex-col gap-20 md:gap-28">
        <SectionHeading
          layout="split"
          size="lg"
          eyebrow="El sistema de cuatro niveles"
          title="Empiece pequeño. Vea resultados. Escale con confianza."
          description="Cada nivel resuelve un problema concreto y prepara el terreno para el siguiente. No son servicios sueltos: son los pasos de un mismo sistema de crecimiento."
        />

        <div ref={railRef} className="relative flex flex-col">
          {/* connecting rail — the track */}
          <div
            aria-hidden
            className="absolute left-[19px] top-3 bottom-3 hidden w-px bg-border md:block"
          />
          {/* the light that travels down it as you scroll through the system */}
          <div
            ref={railFillRef}
            aria-hidden
            className="absolute left-[19px] top-3 bottom-3 hidden w-px origin-top bg-gradient-to-b from-accent-400 to-accent-600 shadow-[0_0_12px_rgba(79,209,224,0.6)] md:block"
          />

          {SERVICE_LEVELS.map((level, i) => (
            <div
              key={level.id}
              id={level.id}
              data-reveal-level
              className={cn(
                "relative grid grid-cols-1 gap-6 py-12 transition-colors duration-500 md:grid-cols-[40px_1fr] md:gap-10 md:py-16",
                i !== SERVICE_LEVELS.length - 1 && "border-b border-border",
                !level.featured && "hover:bg-surface-900/20"
              )}
            >
              <div className="hidden md:block">
                <span
                  className={cn(
                    "relative z-10 flex size-10 items-center justify-center rounded-full border font-mono text-[12px]",
                    level.featured
                      ? "border-accent-400 bg-accent-500/15 text-accent-300 shadow-[var(--shadow-glow-accent)]"
                      : "border-border-strong bg-surface-900 text-fg-subtle"
                  )}
                >
                  {level.n}
                  {!level.featured && (
                    <span
                      ref={activationRefs[i]}
                      aria-hidden
                      className="absolute inset-0 rounded-full border border-accent-400 shadow-[var(--shadow-glow-accent)]"
                    />
                  )}
                </span>
              </div>

              <CardOrPlain featured={level.featured}>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 md:hidden">
                    <span className="font-mono text-[12px] text-fg-faint">{level.n}</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-400">
                    {level.tag}
                  </span>
                  <h3 className="font-display text-[28px] leading-[1.08] text-fg md:text-[36px]">
                    {level.name}
                  </h3>
                  <p className="max-w-[42ch] text-[15.5px] leading-[1.7] text-fg-muted">
                    {level.goal}
                  </p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-mono text-[22px] text-fg">{level.priceRange}</span>
                    {level.priceSuffix && (
                      <span className="font-mono text-[14px] text-fg-faint">
                        {level.priceSuffix}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-8">
                  <ul className="flex flex-col gap-3.5">
                    {level.outcomes.slice(0, 3).map((o) => (
                      <li key={o} className="flex items-start gap-3 text-[14.5px] text-fg-muted">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent-400" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                  <div>
                    <Button
                      href={level.ctaHref}
                      variant={level.featured ? "primary" : "secondary"}
                      icon
                    >
                      {level.ctaLabel}
                    </Button>
                  </div>
                </div>
              </CardOrPlain>
            </div>
          ))}
        </div>

        <div
          ref={ctaRef}
          className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-surface-900/40 p-8 md:flex-row md:items-center md:p-10"
        >
          <p data-reveal className="max-w-[46ch] text-[16px] text-fg-muted">
            ¿No sabe en qué nivel empezar? La auditoría se lo dice con datos, no con
            suposiciones.
          </p>
          <div data-reveal>
            <Button href="/servicios" variant="secondary" icon>
              Ver todos los servicios
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
