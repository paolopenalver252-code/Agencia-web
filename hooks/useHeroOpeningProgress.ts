"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const OPENING_DURATION = 1.8; // Hero Intro Redesign: aligned with the new "0-2s, environment wakes" beat

/**
 * Cinematic Engine, Module 10 — the Hero's "environment waking up" driver.
 * Mirrors hooks/useHeroScrollProgress.ts's shape (one shared ref, many
 * independent consumers each applying their own blend) but is time-based
 * from mount instead of scroll-based, since this is about the opening
 * beat, not scroll position.
 *
 * Every consumer multiplies its own existing opacity/intensity/amplitude
 * by this ref — never touching resting/structural values — so the camera,
 * lights, particles, and Growth Core all fade in together instead of
 * snapping to fully active on frame 1.
 */
export function useHeroOpeningProgress() {
  const progress = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      progress.current = 1;
      return;
    }
    const state = { v: 0 };
    const tween = gsap.to(state, {
      v: 1,
      duration: OPENING_DURATION,
      ease: "power2.out",
      onUpdate: () => {
        progress.current = state.v;
      },
    });
    return () => {
      tween.kill();
    };
  }, [reducedMotion]);

  return progress;
}
