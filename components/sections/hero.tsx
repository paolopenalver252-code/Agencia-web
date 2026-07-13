"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { HeroAtmosphere } from "@/components/sections/hero-atmosphere";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Container } from "@/components/ui/container";
import { HeroSystem } from "@/components/sections/hero-system";
import { EASE_SIGNATURE, SPRING_LIGHT, SPRING_HEAVY } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const TRUST = [
  { value: "6 años", label: "en marketing sanitario" },
  { value: "40+", label: "clínicas gestionadas" },
  { value: "<2h", label: "tiempo de respuesta" },
  { value: "4.9/5", label: "valoración media" },
];

// Cinematic Engine, Module 1: the Hero only ever mounts the Scene through
// this dynamic import (never touches @react-three/fiber/three directly).
// `ssr:false` is required — R3F's Canvas needs browser-only APIs Next.js
// doesn't have during server rendering.
const HeroScene = dynamic(() => import("@/scenes/hero-scene"), { ssr: false });

// The opening sequence: light first, then the message wakes up one line at
// a time. Slower and quieter than a normal section reveal — this is the
// only scene in the product that gets to take its time.
const WAKE = {
  eyebrow: 1.0,
  headline: 1.2,
  deck: 1.7,
  ctas: 1.9,
  trust: 2.1,
};

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const textWrapperRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLSpanElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const deckRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();

  // textY: the only scroll value here routed through the shared drift
  // helper's semantics — collapses under reduced motion, matching every
  // other useLayer-based parallax in this codebase.
  useGSAP(
    () => {
      if (!ref.current || reducedMotion) return;
      const targets = [particleRef.current, textWrapperRef.current].filter(Boolean) as HTMLElement[];
      if (!targets.length) return;
      const tween = gsap.fromTo(
        targets,
        { y: 0 },
        {
          y: 30,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: SPRING_LIGHT.scrub },
        }
      );
      return () => { tween.scrollTrigger?.kill(); tween.kill(); };
    },
    { dependencies: [reducedMotion] }
  );

  // fade: unsprung in the original (raw useTransform, no spring) — the
  // closest GSAP equivalent is scrub:true (follows scroll with no lag),
  // and — like the other raw (non-useScrollDrift) scroll values in the
  // Hero cluster — it does not collapse under reduced motion. Reaches 0 at
  // 80% of the section's scroll distance and holds there for the rest,
  // positioned within a 1-unit timeline the same way as the SPRING_HEAVY
  // group below rather than shrinking the ScrollTrigger's own start/end.
  useGSAP(() => {
    if (!ref.current || !textWrapperRef.current) return;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
    });
    tl.fromTo(textWrapperRef.current, { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "none" }, 0);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  // cameraPush + exitBlur + the continuation cue all share SPRING_HEAVY —
  // one scrubbed timeline, each positioned at its own fraction of the
  // section's scroll distance, mirroring Framer's shared-progress model.
  useGSAP(() => {
    if (!ref.current) return;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: SPRING_HEAVY.scrub },
    });
    if (textWrapperRef.current) {
      tl.fromTo(textWrapperRef.current, { scale: 1 }, { scale: 1.018, duration: 0.15, ease: "none" }, 0);
      tl.fromTo(textWrapperRef.current, { filter: "blur(0px)" }, { filter: "blur(10px)", duration: 0.35, ease: "none" }, 0.45);
    }
    if (cueRef.current) {
      tl.fromTo(cueRef.current, { opacity: 0.55 }, { opacity: 1, duration: 1, ease: "none" }, 0);
      tl.fromTo(cueRef.current, { height: 176 }, { height: 340, duration: 1, ease: "none" }, 0);
    }
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  // One-shot wake sequence — mount reveals, not scroll-triggered.
  useGSAP(
    () => {
      if (reducedMotion) {
        if (eyebrowRef.current) gsap.set(eyebrowRef.current, { autoAlpha: 1 });
        if (headlineRef.current) gsap.set(headlineRef.current, { autoAlpha: 1, filter: "blur(0px)" });
        if (deckRef.current) gsap.set(deckRef.current, { autoAlpha: 1 });
        if (ctasRef.current) gsap.set(ctasRef.current, { autoAlpha: 1 });
        if (trustRef.current) gsap.set(trustRef.current, { autoAlpha: 1 });
        return;
      }
      if (eyebrowRef.current) {
        gsap.fromTo(eyebrowRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, delay: WAKE.eyebrow, ease: EASE_SIGNATURE });
      }
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { autoAlpha: 0, y: 30, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.4, delay: WAKE.headline, ease: EASE_SIGNATURE }
        );
      }
      if (deckRef.current) {
        gsap.fromTo(deckRef.current, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, delay: WAKE.deck, ease: EASE_SIGNATURE });
      }
      if (ctasRef.current) {
        gsap.fromTo(ctasRef.current, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, delay: WAKE.ctas, ease: EASE_SIGNATURE });
      }
      if (trustRef.current) {
        gsap.fromTo(trustRef.current, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, delay: WAKE.trust, ease: EASE_SIGNATURE });
      }
    },
    { dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-40 pb-32 md:pt-48 md:pb-24"
    >
      {/* Cinematic Engine, Module 1: foundation only — renders nothing
          visible yet (see scenes/hero-scene.tsx). pointer-events-none so it
          can never intercept the Hero's existing interactive content. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <HeroScene heroRef={ref} />
      </div>

      <HeroAtmosphere sceneRef={ref} />

      {/* a couple of slow particles — the only continuous motion besides the light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
        <span
          ref={particleRef}
          className="animate-drift-slow absolute left-[5%] top-[20%] size-1.5 rounded-full bg-accent-400/40 blur-[1px]"
        />
        <span className="animate-drift absolute right-[8%] top-[36%] size-1 rounded-full bg-accent-300/30 blur-[1px]" />
      </div>

      <Container className="relative">
        <div ref={textWrapperRef} className="flex flex-col">
          {/* the headline — undivided, full width, nothing else shares this space */}
          <div ref={eyebrowRef}>
            <Eyebrow>Para clínicas y centros de bienestar</Eyebrow>
          </div>

          <h1
            ref={headlineRef}
            className="font-display mt-6 text-[52px] font-normal leading-[1.02] tracking-[-0.02em] text-fg sm:text-[72px] md:text-[92px] lg:text-[116px] xl:text-[136px]"
          >
            El sistema que{" "}
            <span className="text-gradient-accent font-normal italic">
              llena la agenda
            </span>{" "}
            de su clínica.
          </h1>

          {/* the lower band — deliberately asymmetric: a denser left column
              carries the deck, CTA and proof; a lighter, isolated column on
              the right holds the system glimpse. Neither ever touches the
              headline above — they live entirely below it in normal flow. */}
          <div className="mt-16 grid grid-cols-1 items-start gap-14 md:mt-20 lg:mt-28 lg:grid-cols-[1.3fr_1fr] lg:gap-10 xl:gap-16">
            <div className="flex flex-col items-start gap-8 lg:pt-2">
              <p
                ref={deckRef}
                className="max-w-[46ch] text-[17px] leading-[1.75] text-fg-muted lg:text-[18px]"
              >
                Visibilidad local, automatización de reservas y reputación digital,
                combinadas en un solo sistema que trabaja mientras usted atiende a sus
                pacientes.
              </p>

              <div ref={ctasRef} className="flex flex-wrap items-center gap-5">
                <Button
                  href="/contacto"
                  size="lg"
                  icon
                  className="h-16 px-10 text-[16px] tracking-[0.005em] duration-700"
                >
                  Reservar mi auditoría
                </Button>
                <Button href="/#proceso" variant="ghost" size="lg">
                  Ver cómo funciona
                </Button>
              </div>

              <div
                ref={trustRef}
                className="mt-6 grid w-full max-w-[520px] grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-6 sm:grid-cols-4"
              >
                {TRUST.map((t) => (
                  <div key={t.label} className="flex flex-col gap-1">
                    <span className="font-mono text-[18px] text-fg">{t.value}</span>
                    <span className="text-[11.5px] leading-tight text-fg-faint">{t.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* the system, glimpsed — a living cluster, framed by space */}
            <div className="hidden lg:flex lg:justify-end">
              <HeroSystem />
            </div>
          </div>
        </div>
      </Container>

      {/* continuation cue — the light grows toward the edge as the camera
          approaches it, so the next scene opens rather than cuts in */}
      <div
        ref={cueRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0"
      >
        <div
          className="animate-hero-breathe size-full"
          style={{
            background:
              "linear-gradient(0deg, transparent 0%, rgba(79,209,224,0.12) 45%, transparent 100%)",
          }}
        />
      </div>
    </section>
  );
}
