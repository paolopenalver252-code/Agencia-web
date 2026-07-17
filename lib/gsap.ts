import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase, ScrollTrigger);
}

/**
 * POTENARIS motion primitives — GSAP port.
 * Every curve decelerates like a physical object settling into place —
 * never linear, never robotic, never bouncy.
 *
 * CustomEase.create(name, "M0,0 Cx1,y1 x2,y2 1,1") takes the same four
 * cubic-bezier control points Framer Motion's `ease: [x1,y1,x2,y2]` used,
 * so these are exact ports, not visual approximations.
 */
export const EASE_SIGNATURE =
  typeof window !== "undefined"
    ? CustomEase.create("easeSignature", "M0,0 C0.16,1 0.3,1 1,1")
    : "power3.out"; // confident, decisive settle
export const EASE_SOFT =
  typeof window !== "undefined"
    ? CustomEase.create("easeSoft", "M0,0 C0.22,1 0.36,1 1,1")
    : "power2.out"; // gentle, ambient
export const EASE_OUT =
  typeof window !== "undefined"
    ? CustomEase.create("easeOut", "M0,0 C0.25,0.46 0.45,0.94 1,1")
    : "power2.out"; // standard exit

export const durations = {
  instant: 0.2,
  fast: 0.4,
  base: 0.7,
  slow: 1.1,
  ambient: 2.4,
} as const;

/**
 * ScrollTrigger start point approximating Framer's viewportOnce
 * margin: "-10% 0px -10% 0px" (shrinks the intersection box symmetrically).
 * Since these all fire once, only the entry threshold matters.
 */
const SCROLL_START = "top 90%";

type RevealOpts = { delay?: number; y?: number; reducedMotion?: boolean };

/**
 * Reduced-motion policy shared by every reveal helper below: collapse
 * straight to the final visible state, no tween, no ScrollTrigger — the
 * GSAP equivalent of Framer's MotionConfig reducedMotion="user" degrade.
 */
function skipToFinalState(el: gsap.TweenTarget, finalVars: gsap.TweenVars) {
  return gsap.set(el, finalVars);
}

export function revealUp(el: gsap.TweenTarget, { delay = 0, y = 28, reducedMotion = false }: RevealOpts = {}) {
  if (reducedMotion) return skipToFinalState(el, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
  return gsap.fromTo(
    el,
    { autoAlpha: 0, y, filter: "blur(6px)" },
    {
      autoAlpha: 1,
      y: 0,
      filter: "blur(0px)",
      duration: durations.slow,
      delay,
      ease: EASE_SIGNATURE,
      scrollTrigger: { trigger: el as gsap.DOMTarget, start: SCROLL_START, once: true },
    }
  );
}

export function revealCamera(el: gsap.TweenTarget, { delay = 0, reducedMotion = false }: RevealOpts = {}) {
  if (reducedMotion) return skipToFinalState(el, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)" });
  return gsap.fromTo(
    el,
    { autoAlpha: 0, y: 20, scale: 0.985, filter: "blur(4px)" },
    {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      duration: durations.slow,
      delay,
      ease: EASE_SIGNATURE,
      scrollTrigger: { trigger: el as gsap.DOMTarget, start: SCROLL_START, once: true },
    }
  );
}

export function revealScale(el: gsap.TweenTarget, { delay = 0, reducedMotion = false }: RevealOpts = {}) {
  if (reducedMotion) return skipToFinalState(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" });
  return gsap.fromTo(
    el,
    { autoAlpha: 0, scale: 0.94, filter: "blur(8px)" },
    {
      autoAlpha: 1,
      scale: 1,
      filter: "blur(0px)",
      duration: durations.slow,
      delay,
      ease: EASE_SIGNATURE,
      scrollTrigger: { trigger: el as gsap.DOMTarget, start: SCROLL_START, once: true },
    }
  );
}

export function staggerReveal(
  container: gsap.DOMTarget,
  targets: gsap.TweenTarget,
  {
    stagger = 0.09,
    delayChildren = 0,
    reducedMotion = false,
    immediate = false,
  }: { stagger?: number; delayChildren?: number; reducedMotion?: boolean; immediate?: boolean } = {}
) {
  if (reducedMotion) return skipToFinalState(targets, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: 28, filter: "blur(6px)" },
    {
      autoAlpha: 1,
      y: 0,
      filter: "blur(0px)",
      duration: durations.slow,
      ease: EASE_SIGNATURE,
      stagger,
      delay: delayChildren,
      // page-hero-style mount reveals (Framer's initial/animate, not
      // whileInView) play immediately instead of waiting on a ScrollTrigger.
      scrollTrigger: immediate ? undefined : { trigger: container, start: SCROLL_START, once: true },
    }
  );
}

/**
 * A signal traveling along a path, forever — the "proof of life" pulse used
 * in three places in this codebase (PulseConnector, HeroSystem's network
 * lines). Position moves linearly start→end across the whole duration;
 * opacity rides a separate triangular 0→1→0 keyframe over that same span,
 * so the dot fades in, peaks at the midpoint, and fades out exactly as it
 * arrives — matching Framer's `[from,to]` position + `[0,1,0]` opacity
 * combo. `isAttr` switches between SVG attributes (cx/cy) and CSS/transform
 * properties (left/top) as the traveled dimension.
 */
export function signalPulse(
  el: gsap.TweenTarget,
  {
    duration,
    repeatDelay,
    delay = 0,
    from,
    to,
    isAttr = false,
  }: {
    duration: number;
    repeatDelay: number;
    delay?: number;
    from: Record<string, number | string>;
    to: Record<string, number | string>;
    isAttr?: boolean;
  }
) {
  const tl = gsap.timeline({ repeat: -1, repeatDelay, delay });
  tl.fromTo(
    el,
    isAttr ? { attr: from } : from,
    { ...(isAttr ? { attr: to } : to), duration, ease: "sine.inOut" },
    0
  );
  tl.to(
    el,
    { keyframes: { "0%": { opacity: 0 }, "50%": { opacity: 1 }, "100%": { opacity: 0 } }, duration, ease: "sine.inOut" },
    0
  );
  return tl;
}

/**
 * A faint light passing across an element once — the Cinematic Engine
 * Module 7 microdetail for text reveals ("the system generating the
 * message"). Same dual-tween shape as `signalPulse` (motion + a separate
 * triangular opacity keyframe sharing position 0), repurposed for a
 * horizontal sweep instead of a traveling dot. Single pass, no repeat —
 * deliberately short and quiet, never a loading-bar look.
 */
export function lightSweep(el: gsap.TweenTarget, { duration = 0.7, delay = 0 }: { duration?: number; delay?: number } = {}) {
  const tl = gsap.timeline({ delay });
  tl.fromTo(el, { xPercent: -130 }, { xPercent: 130, duration, ease: "sine.inOut" }, 0);
  tl.to(
    el,
    { keyframes: { "0%": { opacity: 0 }, "50%": { opacity: 0.4 }, "100%": { opacity: 0 } }, duration, ease: "sine.inOut" },
    0
  );
  return tl;
}

/**
 * Spring-weight tiers, ported from physical springs to duration/ease pairs.
 * All three springs used in this codebase are overdamped (damping ratio > 1,
 * no bounce), so power-curve eases reproduce the "fast start, long soft
 * tail" settle shape without needing elastic/back overshoot.
 *
 * For continuously scroll-driven use (ScrollTrigger `scrub`), the `scrub`
 * number is the follow-lag equivalent of the spring's stiffness/damping.
 */
export const SPRING_HEAVY = { duration: 1.1, ease: "power3.out", scrub: 1.1 } as const;
export const SPRING_MEDIUM = { duration: 0.75, ease: "power2.out", scrub: 0.75 } as const;
export const SPRING_LIGHT = { duration: 0.5, ease: "power2.out", scrub: 0.45 } as const;
