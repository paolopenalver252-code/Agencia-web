"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { AmbientBackground } from "@/components/effects/ambient-background";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";
import { staggerReveal } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function FinalCta() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!rootRef.current) return;
      staggerReveal(rootRef.current, rootRef.current.querySelectorAll("[data-reveal]"), {
        stagger: 0.1,
        reducedMotion,
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  return (
    <section className="relative flex flex-col justify-center overflow-hidden py-40 md:py-56 lg:min-h-[100vh]">
      <AmbientBackground />
      <Container>
        <div
          ref={rootRef}
          className="mx-auto flex max-w-[760px] flex-col items-center gap-8 text-center"
        >
          <div data-reveal>
            <Eyebrow>El siguiente paso</Eyebrow>
          </div>

          <h2
            data-reveal
            className="font-display max-w-[16ch] text-[42px] font-normal leading-[1.03] text-fg sm:text-[58px] md:text-[72px]"
          >
            Deje de esperar a que el boca a boca haga su trabajo.
          </h2>

          <p data-reveal className="max-w-[48ch] text-[17px] leading-[1.7] text-fg-muted">
            Reserve su auditoría de visibilidad y reservas, y sepa exactamente qué le
            está costando pacientes hoy mismo.
          </p>

          <div data-reveal className="mt-3">
            <Button href="/contacto" size="lg" icon>
              Reservar mi auditoría
            </Button>
          </div>

          <p data-reveal className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-faint">
            Desde 29€ · Respuesta en menos de 2h laborables
          </p>
        </div>
      </Container>
    </section>
  );
}
