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
import { HeroEnergyGlow } from "@/components/sections/hero-energy-glow";
import { EASE_SIGNATURE, EASE_SOFT, EASE_OUT, SPRING_LIGHT, SPRING_HEAVY, lightSweep } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { energyBus } from "@/lib/energy-events";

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
//
// Cinematic Engine, Module 7: the headline itself is no longer a single
// block — it's a ~2s internal stagger across 3 groups (see
// HEADLINE_STAGGER/HEADLINE_DURATION below), so everything after it shifts
// later to respect "subtitle begins only after the headline has almost
// completed" and "the CTA appears last."
//
// Hero Intro Redesign: the environment now gets a full brand moment before
// any value-prop text — a centered "POTENARIS / AI Growth Systems"
// wordmark holds the screen while the 3D scene wakes up, then dissolves
// into the existing headline sequence below (unchanged internally, just
// shifted later). See WORDMARK for its own timing.
const WORDMARK = {
  in: 2.0,
  outStart: 6.0,
  outDuration: 0.9,
};
const WAKE = {
  eyebrow: 6.1,
  headline: 6.4,
  deck: 8.0,
  ctas: 8.8,
  trust: 9.3,
};
const HEADLINE_STAGGER = 0.35;
const HEADLINE_GROUP_DURATION = 1.0;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const textWrapperRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLSpanElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineWrap1Ref = useRef<HTMLSpanElement>(null);
  const headlineWrap2Ref = useRef<HTMLSpanElement>(null);
  const headlineWrap3Ref = useRef<HTMLSpanElement>(null);
  const headlineGroup1Ref = useRef<HTMLSpanElement>(null);
  const headlineGroup2Ref = useRef<HTMLSpanElement>(null);
  const headlineGroup3Ref = useRef<HTMLSpanElement>(null);
  const headlineSweep1Ref = useRef<HTMLSpanElement>(null);
  const headlineSweep2Ref = useRef<HTMLSpanElement>(null);
  const headlineSweep3Ref = useRef<HTMLSpanElement>(null);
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
  //
  // Cinematic Engine, Module 7: the headline is no longer one block fading
  // in — it's 3 staggered groups (opacity + small y + blur reduction +
  // letter-spacing normalization + subtle scale), each with a faint light
  // sweep passing across it, "as if the system is generating the message."
  // The subtitle follows with a softer, lower-intensity reveal once the
  // headline is almost settled, and the CTA arrives last, its own reveal
  // ending in the same brief glow Module 6 uses for a pulse arriving at it
  // (`energyBus`) — one shared effect, two legitimate triggers.
  //
  // Cinematic Engine, Module 10: the Canvas wrapper gets a quick,
  // bulletproof opacity fade-in first (`canvasWrapperRef`) -- "background
  // becomes visible" -- resolving before the slower, more choreographed
  // light/particle/Growth-Core fade (driven by useHeroOpeningProgress,
  // inside the 3D layer itself) finishes, so nothing pops in unstyled.
  useGSAP(
    () => {
      const headlineWraps = [headlineWrap1Ref.current, headlineWrap2Ref.current, headlineWrap3Ref.current];
      const headlineGroups = [headlineGroup1Ref.current, headlineGroup2Ref.current, headlineGroup3Ref.current];
      const headlineSweeps = [headlineSweep1Ref.current, headlineSweep2Ref.current, headlineSweep3Ref.current];

      if (reducedMotion) {
        if (canvasWrapperRef.current) gsap.set(canvasWrapperRef.current, { opacity: 1 });
        if (wordmarkRef.current) gsap.set(wordmarkRef.current, { autoAlpha: 0 });
        if (eyebrowRef.current) gsap.set(eyebrowRef.current, { autoAlpha: 1 });
        gsap.set(headlineWraps.filter(Boolean) as HTMLElement[], { filter: "blur(0px)" });
        gsap.set(headlineGroups.filter(Boolean) as HTMLElement[], { autoAlpha: 1, scale: 1, letterSpacing: "-0.02em" });
        gsap.set(headlineSweeps.filter(Boolean) as HTMLElement[], { autoAlpha: 0 });
        if (deckRef.current) gsap.set(deckRef.current, { autoAlpha: 1 });
        if (ctasRef.current) gsap.set(ctasRef.current, { autoAlpha: 1 });
        if (trustRef.current) gsap.set(trustRef.current, { autoAlpha: 1 });
        return;
      }

      if (canvasWrapperRef.current) {
        gsap.fromTo(canvasWrapperRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: EASE_SOFT });
      }

      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { autoAlpha: 0, scale: 1.05, filter: "blur(14px)" },
          { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 1.2, delay: WORDMARK.in, ease: EASE_SIGNATURE }
        );
        gsap.to(wordmarkRef.current, {
          autoAlpha: 0,
          scale: 0.97,
          filter: "blur(10px)",
          duration: WORDMARK.outDuration,
          delay: WORDMARK.outStart,
          ease: EASE_OUT,
        });
      }

      if (eyebrowRef.current) {
        gsap.fromTo(eyebrowRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, delay: WAKE.eyebrow, ease: EASE_SIGNATURE });
      }

      headlineGroups.forEach((group, i) => {
        if (!group) return;
        const groupDelay = WAKE.headline + i * HEADLINE_STAGGER;
        // The blur lives on the outer wrapper, never on the group span
        // itself: `text-gradient-accent` (the "llena la agenda" segment)
        // paints its gradient via `background-clip: text`, and applying
        // `filter` directly to an element that also uses background-clip:
        // text is a known Chromium rendering bug that can make the text
        // disappear entirely. Splitting blur onto a sibling wrapper (which
        // has no background-clip of its own) avoids the conflict while
        // still reading as one unified motion.
        const wrap = headlineWraps[i];
        if (wrap) {
          gsap.fromTo(
            wrap,
            { filter: "blur(4px)" },
            { filter: "blur(0px)", duration: HEADLINE_GROUP_DURATION, delay: groupDelay, ease: EASE_SIGNATURE }
          );
        }
        gsap.fromTo(
          group,
          { autoAlpha: 0, y: 18, scale: 0.985, letterSpacing: "0.02em" },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            letterSpacing: "-0.02em",
            duration: HEADLINE_GROUP_DURATION,
            delay: groupDelay,
            ease: EASE_SIGNATURE,
          }
        );
        const sweep = headlineSweeps[i];
        if (sweep) lightSweep(sweep, { duration: 0.7, delay: groupDelay });
      });

      if (deckRef.current) {
        gsap.fromTo(deckRef.current, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: WAKE.deck, ease: EASE_SOFT });
      }
      if (ctasRef.current) {
        gsap.fromTo(
          ctasRef.current,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            delay: WAKE.ctas,
            ease: EASE_SIGNATURE,
            onComplete: () => energyBus.emit("cta-arrival"),
          }
        );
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
      <div ref={canvasWrapperRef} aria-hidden className="pointer-events-none absolute inset-0">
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

      {/* Hero Intro Redesign: the brand moment — holds the screen while the
          environment wakes up, then dissolves into the headline below.
          Purely decorative/temporary, so it stays out of the a11y tree;
          the real, permanent site identity lives in the navbar's Logo. */}
      <div
        ref={wordmarkRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4"
      >
        {/* electric-blue neon backlight — existing accent tokens only,
            positioned behind the wordmark text via DOM order (same
            glow-then-content pattern as components/ui/spotlight-card.tsx) */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[90vw] max-w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-400/30 blur-[100px]"
        />
        <span className="font-display text-[64px] tracking-[-0.01em] text-fg sm:text-[88px] md:text-[110px]">
          POTENARIS
        </span>
        <Eyebrow dot={false}>AI Growth Systems</Eyebrow>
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
            {/* Cinematic Engine, Module 7: 3 logical groups (the headline's
                existing natural split, incl. the pre-existing gradient span)
                — each wrapped for an independent staggered reveal plus a
                faint light sweep, "as if the system is generating the
                message." Copy and gradient styling are unchanged. */}
            <span ref={headlineWrap1Ref} className="relative inline-block">
              <span ref={headlineGroup1Ref} className="inline-block">
                El sistema que
              </span>
              <span
                ref={headlineSweep1Ref}
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent-300/40 to-transparent opacity-0 blur-[2px]"
              />
            </span>{" "}
            <span ref={headlineWrap2Ref} className="relative inline-block">
              <span ref={headlineGroup2Ref} className="inline-block text-gradient-accent font-normal italic">
                llena la agenda
              </span>
              <span
                ref={headlineSweep2Ref}
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent-300/40 to-transparent opacity-0 blur-[2px]"
              />
            </span>{" "}
            <span ref={headlineWrap3Ref} className="relative inline-block">
              <span ref={headlineGroup3Ref} className="inline-block">
                de su clínica.
              </span>
              <span
                ref={headlineSweep3Ref}
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent-300/40 to-transparent opacity-0 blur-[2px]"
              />
            </span>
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
                <HeroEnergyGlow>
                  <Button
                    href="/contacto"
                    size="lg"
                    icon
                    className="h-16 px-10 text-[16px] tracking-[0.005em] duration-700 hover:translate-y-0"
                  >
                    Reservar mi auditoría
                  </Button>
                </HeroEnergyGlow>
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
