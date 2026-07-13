"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The site's single scroll controller. Mounted once (via ScrollProvider in
 * the root layout), never per-section — every existing GSAP ScrollTrigger
 * instance across the already-migrated 2D UI depends on staying in sync
 * with whatever drives scroll, so this is the one place that's allowed to
 * touch it.
 *
 * Standard GSAP↔Lenis integration: Lenis's own `scroll` event tells
 * ScrollTrigger to recompute, and GSAP's `gsap.ticker` (already the single
 * rAF driver for every GSAP tween/ScrollTrigger in this app) also drives
 * Lenis's `raf` — one requestAnimationFrame loop total, not two competing
 * ones. `ScrollTrigger.refresh()` runs once Lenis is attached so trigger
 * positions are measured against the now-virtualized scroll.
 */
export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis();

    lenis.on("scroll", ScrollTrigger.update);

    function raf(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
}
