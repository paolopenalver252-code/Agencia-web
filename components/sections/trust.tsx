"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Glow } from "@/components/effects/glow";
import { staggerReveal, revealUp, SPRING_HEAVY } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useParallaxLayer } from "@/lib/gsap-scene";

const CAPABILITIES = [
  "SEO local sanitario",
  "Google Business Profile",
  "Automatización WhatsApp / SMS",
  "Cumplimiento RGPD",
  "Gestión de reputación",
  "Reporting mensual",
];

export function Trust() {
  const ref = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const reducedMotion = useReducedMotion();

  useParallaxLayer(ref, glowRef, 140, SPRING_HEAVY);

  useGSAP(
    () => {
      if (pillsRef.current) {
        staggerReveal(pillsRef.current, pillsRef.current.querySelectorAll("[data-reveal]"), {
          stagger: 0.05,
          reducedMotion,
        });
      }
      if (quoteRef.current) revealUp(quoteRef.current, { reducedMotion });
    },
    { dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={ref}
      className="relative flex flex-col justify-center overflow-hidden py-32 md:py-48 lg:min-h-[135vh]"
    >
      <div ref={glowRef}>
        <Glow position="center-right" size="xl" />
      </div>
      <Container className="flex flex-col gap-24 md:gap-32">
        <SectionHeading
          layout="split"
          size="md"
          eyebrow="Por qué funciona"
          title="Especializados en un solo sector. Nunca dispersos."
          description="No trabajamos con restaurantes, inmobiliarias ni comercio electrónico. Solo con centros de bienestar, clínicas privadas y profesionales de la salud — y esa especialización es, precisamente, la razón por la que el sistema funciona."
        />

        <div ref={pillsRef} className="flex flex-wrap gap-3 lg:ml-[10%]">
          {CAPABILITIES.map((c) => (
            <span
              key={c}
              data-reveal
              className="rounded-full border border-border px-4 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-fg-muted transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-border-accent hover:bg-surface-900/40 hover:text-fg"
            >
              {c}
            </span>
          ))}
        </div>

        <blockquote ref={quoteRef} className="relative flex flex-col gap-8 lg:ml-[18%] lg:mt-8">
          <p className="font-display max-w-[24ch] text-[34px] font-normal italic leading-[1.15] text-fg sm:text-[46px] md:text-[60px] lg:text-[68px]">
            Un sistema de crecimiento no promete magia. Promete claridad: qué
            está funcionando, qué no, y qué hacer a continuación.
          </p>
          <footer className="flex items-center gap-4 font-mono text-[12px] uppercase tracking-[0.16em] text-fg-faint">
            <span className="h-px w-10 bg-border" />
            — Equipo POTENARIS
          </footer>
        </blockquote>
      </Container>
    </section>
  );
}
