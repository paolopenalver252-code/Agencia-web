"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type SpringTier = { scrub: number };

/**
 * Symmetric scroll-linked depth-layer drift, replacing useScene + useLayer.
 * `sceneRef` is the "camera" — the section whose traversal through the
 * viewport drives progress (Framer's useScene ref, offset
 * ["start end","end start"] === ScrollTrigger's "top bottom" → "bottom top")
 * — while `targetRef` is the layer actually being moved. They're often
 * different elements (e.g. a small Glow div drifting as its whole parent
 * section scrolls by), so the two must stay decoupled rather than both
 * being the same ref, or the scroll-progress mapping would be wrong.
 * ScrollTrigger's `scrub` is the idiomatic GSAP equivalent of a spring
 * following scroll position with lag. Under prefers-reduced-motion, no
 * ScrollTrigger is created at all, leaving the layer at its natural
 * static position (range collapsed to 0).
 */
export function useParallaxLayer<S extends HTMLElement, T extends HTMLElement>(
  sceneRef: RefObject<S | null>,
  targetRef: RefObject<T | null>,
  distance: number,
  spring: SpringTier
) {
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!sceneRef.current || !targetRef.current || reducedMotion) return;
      const tween = gsap.fromTo(
        targetRef.current,
        { y: distance },
        {
          y: -distance,
          ease: "none",
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: spring.scrub,
          },
        }
      );
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { dependencies: [reducedMotion, distance, spring.scrub], scope: sceneRef }
  );
}
