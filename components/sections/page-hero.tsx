"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { AmbientBackground } from "@/components/effects/ambient-background";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { staggerReveal } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function PageHero({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!rootRef.current) return;
      staggerReveal(rootRef.current, rootRef.current.querySelectorAll("[data-reveal]"), {
        stagger: 0.1,
        delayChildren: 0.05,
        reducedMotion,
        immediate: true,
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  return (
    <section className="relative flex min-h-[74vh] flex-col justify-end overflow-hidden pt-40 pb-24 md:pb-32">
      <AmbientBackground variant="hero" />
      <Container>
        <div
          ref={rootRef}
          className={
            align === "center"
              ? "mx-auto flex max-w-[820px] flex-col items-center gap-7 text-center"
              : "flex max-w-[720px] flex-col items-start gap-7"
          }
        >
          <div data-reveal>
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
          <h1
            data-reveal
            className="font-display max-w-[15ch] text-[44px] font-normal leading-[1.0] text-fg sm:text-[60px] md:text-[76px]"
          >
            {title}
          </h1>
          {description && (
            <p data-reveal className="max-w-[44ch] text-[17px] leading-[1.75] text-fg-muted">
              {description}
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
