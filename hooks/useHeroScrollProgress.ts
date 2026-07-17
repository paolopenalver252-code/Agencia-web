"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SPRING_MEDIUM } from "@/lib/gsap";

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Cinematic Engine, Module 9 — the single source of scroll progress for
 * every R3F component that needs it (camera, lights, fog, depth layers,
 * particles). Replaces each of those components rolling its own
 * `ScrollTrigger` on the same `heroRef`/range with one shared instance.
 *
 * `progress` is pre-shaped through one canonical ease (zero derivative at
 * both ends — "accelerate and decelerate naturally," and the camera/lights/
 * fog all settle at the boundaries for free, no extra logic needed) so
 * every consumer moves on the same timing curve instead of each inventing
 * its own. `velocity` is GSAP's own scroll velocity, lightly normalized,
 * for the particle field's "reacts slightly to scroll speed" behavior.
 */
export function useHeroScrollProgress(heroRef?: RefObject<HTMLElement | null>) {
  const progress = useRef(0);
  const velocity = useRef(0);

  useEffect(() => {
    if (!heroRef?.current) return;
    const trigger = ScrollTrigger.create({
      trigger: heroRef.current,
      start: "top top",
      end: "bottom top",
      scrub: SPRING_MEDIUM.scrub,
      onUpdate: (self) => {
        progress.current = easeInOutCubic(self.progress);
        velocity.current = self.getVelocity() / 2000;
      },
    });
    return () => trigger.kill();
  }, [heroRef]);

  return { progress, velocity };
}
