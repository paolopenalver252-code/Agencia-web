"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";
import { EASE_SOFT, SPRING_HEAVY } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * The opening scene's environment — built only for the Hero, never shared.
 * The system is not loading. It is waking up: darkness first, then a slow
 * breath of light before anything else is allowed to appear.
 *
 * When `sceneRef` (the Hero section, scroll 0→1 from its top hitting the
 * viewport top to its bottom hitting the viewport top) is supplied, the
 * light itself answers to the camera moving through it — brightening
 * slightly as the system "activates" — layered on top of its own constant,
 * time-based breathing. The two live on separate nested elements on
 * purpose: a CSS `animation` targeting `transform`/`opacity` wins the
 * cascade over an inline style on the same element, so the scroll-driven
 * motion goes on the outer wrapper and the CSS breathing keyframe on an
 * inner one.
 */
export function HeroAtmosphere({ sceneRef }: { sceneRef?: RefObject<HTMLElement | null> }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const light1Ref = useRef<HTMLDivElement>(null);
  const light2Ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!rootRef.current) return;
      if (reducedMotion) {
        gsap.set(rootRef.current, { opacity: 1 });
      } else {
        gsap.fromTo(
          rootRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 2.2, delay: 0.2, ease: EASE_SOFT }
        );
      }
    },
    { dependencies: [reducedMotion] }
  );

  // Activation: the light gently gains presence through the first half of
  // the scroll, then settles — never a flash, just a slow gain. Driven by
  // raw scroll position rather than the shared parallax helper in the
  // original, so (matching that) it does not collapse under reduced motion.
  useGSAP(
    () => {
      const trigger = sceneRef?.current;
      if (!trigger) return;
      const lights = [light1Ref.current, light2Ref.current].filter(Boolean) as HTMLDivElement[];
      if (!lights.length) return;
      const tween = gsap.fromTo(
        lights,
        { opacity: 1, scale: 1 },
        {
          keyframes: {
            "0%": { opacity: 1, scale: 1 },
            "50%": { opacity: 1.2, scale: 1.03 },
            "100%": { opacity: 1.08, scale: 1.06 },
          },
          ease: "none",
          scrollTrigger: { trigger, start: "top top", end: "bottom top", scrub: SPRING_HEAVY.scrub },
        }
      );
      return () => { tween.scrollTrigger?.kill(); tween.kill(); };
    },
    []
  );

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* primary light source — large, slow, barely there */}
      <div
        ref={light1Ref}
        className="absolute left-1/2 top-[-30%] h-[85vw] w-[85vw] max-h-[1100px] max-w-[1100px] -translate-x-1/2"
      >
        <div
          className="animate-hero-breathe size-full rounded-full blur-[160px]"
          style={{
            background: "radial-gradient(circle, rgba(79,209,224,0.85) 0%, rgba(79,209,224,0) 68%)",
          }}
        />
      </div>
      {/* secondary source, offset phase, so the light never feels like one pulse */}
      <div
        ref={light2Ref}
        className="absolute right-[-15%] bottom-[-25%] h-[60vw] w-[60vw] max-h-[760px] max-w-[760px]"
      >
        <div
          className="animate-hero-breathe-slow size-full rounded-full blur-[140px] [animation-delay:-7s]"
          style={{
            background: "radial-gradient(circle, rgba(79,209,224,0.7) 0%, rgba(79,209,224,0) 70%)",
          }}
        />
      </div>

      {/* depth wash — keeps the upper scene darker, so light reads as emerging */}
      <div
        className="absolute inset-x-0 top-0 h-[70%] opacity-70"
        style={{
          background: "linear-gradient(180deg, rgba(15,21,34,0.6) 0%, rgba(5,7,11,0) 100%)",
        }}
      />

      {/* vignette — holds the eye centrally, deepest at the edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(130% 95% at 50% 15%, transparent 35%, rgba(5,7,11,0.78) 100%)",
        }}
      />

      {/* grain — moving almost imperceptibly, the one thing that never sits still */}
      <div className="animate-hero-grain absolute inset-[-10%] opacity-[0.05] mix-blend-overlay">
        <div className="bg-noise absolute inset-0" />
      </div>

      {/* seal — guarantees the very bottom edge reaches the exact void
          color, so the next section never meets a visible brightness step */}
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{ background: "linear-gradient(180deg, transparent 0%, var(--color-void) 100%)" }}
      />
    </div>
  );
}
