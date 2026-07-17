"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { energyBus } from "@/lib/energy-events";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useDeviceCapability } from "@/hooks/useDeviceCapability";
import { cn } from "@/lib/utils";

const MAGNET_RADIUS = 90;
const MAGNET_MAX = 4;
const TILT_MAX = 6; // degrees

/**
 * Cinematic Engine, Module 8 — evolves Module 6's energy-arrival glow
 * wrapper into the full "Cinematic CTA": idle breathing, pointer
 * magnetism, physical hover tilt/elevation, a click ripple, and layered
 * light (outer burst + border/inner glow + a faint glass sheen). Everything
 * lives on this wrapper's own transform/opacity — the <Button> underneath
 * is never touched, so its native hover shadow-expansion still layers in
 * for free (only its conflicting hover-translate is neutralized, from the
 * call site in hero.tsx, to avoid two independent motion sources fighting).
 */
export function HeroEnergyGlow({ children, className }: { children: React.ReactNode; className?: string }) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const borderGlowRef = useRef<HTMLSpanElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);

  const reducedMotion = useReducedMotion();
  const { coarsePointer } = useDeviceCapability();

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      // Defensive: React 19 dev StrictMode mounts this effect twice, and
      // reducedMotion itself corrects one render after the SSR-matched
      // `false` default (see lib/use-reduced-motion.ts) — so a breathing
      // timeline from an earlier pass can still be in flight when this
      // branch runs. Kill anything already animating these targets before
      // forcing the static resting state.
      if (reducedMotion) {
        gsap.killTweensOf([wrapper, glowRef.current, borderGlowRef.current, sheenRef.current, rippleRef.current]);
        gsap.set(wrapper, { scale: 1, x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, transformPerspective: 0 });
        gsap.set(glowRef.current, { opacity: 0, scale: 0.94 });
        gsap.set(borderGlowRef.current, { opacity: 0.12 });
        gsap.set(sheenRef.current, { opacity: 0 });
        return;
      }

      gsap.set(wrapper, { transformPerspective: 800, z: 6 });
      gsap.set(glowRef.current, { opacity: 0, scale: 0.94 });
      gsap.set(borderGlowRef.current, { opacity: 0.14 });
      gsap.set(sheenRef.current, { opacity: 0 });

      // idle breathing — the CTA feels alive even with no interaction;
      // paused during hover so it never fights the hover-driven scale.
      const breathe = gsap.timeline({ repeat: -1, yoyo: true }).to(wrapper, {
        scale: 1.01,
        duration: 4.5,
        ease: "sine.inOut",
      });

      const xTo = gsap.quickTo(wrapper, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(wrapper, "y", { duration: 0.5, ease: "power3.out" });
      const rotateXTo = gsap.quickTo(wrapper, "rotationX", { duration: 0.4, ease: "power3.out" });
      const rotateYTo = gsap.quickTo(wrapper, "rotationY", { duration: 0.4, ease: "power3.out" });

      let hovering = false;

      // Magnetism: the CTA acknowledges an approaching cursor before it's
      // actually hovering — small, decaying with distance, never chasing.
      function handleWindowMove(e: PointerEvent) {
        if (coarsePointer || hovering) return;
        const el = wrapperRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy);
        const proximity = Math.max(0, 1 - dist / MAGNET_RADIUS);
        xTo((dx / (dist || 1)) * proximity * MAGNET_MAX);
        yTo((dy / (dist || 1)) * proximity * MAGNET_MAX);
      }

      function handleEnter() {
        hovering = true;
        breathe.pause();
        gsap.to(wrapper, { scale: 1.02, z: 14, duration: 0.5, ease: "power3.out" });
        gsap.to(borderGlowRef.current, { opacity: 0.4, duration: 0.5, ease: "power3.out" });
        gsap.to(sheenRef.current, { opacity: 0.08, duration: 0.5, ease: "power3.out" });
      }

      // Hover tilt: rotation from cursor position within the button — a
      // different transform channel than magnetism's x/y, so both compose
      // into one motion instead of fighting.
      function handleMove(e: PointerEvent) {
        if (coarsePointer) return;
        const el = wrapperRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rotateYTo(nx * TILT_MAX);
        rotateXTo(-ny * TILT_MAX);
        xTo(nx * MAGNET_MAX);
        yTo(ny * MAGNET_MAX * 0.6);
      }

      function handleLeave() {
        hovering = false;
        rotateXTo(0);
        rotateYTo(0);
        xTo(0);
        yTo(0);
        gsap.to(wrapper, { scale: 1, z: 6, duration: 0.6, ease: "power3.out", onComplete: () => breathe.resume() });
        gsap.to(borderGlowRef.current, { opacity: 0.14, duration: 0.6, ease: "power3.out" });
        gsap.to(sheenRef.current, { opacity: 0, duration: 0.6, ease: "power3.out" });
      }

      function handleDown() {
        gsap.to(wrapper, { scale: hovering ? 0.99 : 0.97, duration: 0.12, ease: "power2.out" });
      }

      function handleUp() {
        gsap.to(wrapper, { scale: hovering ? 1.02 : 1, duration: 0.4, ease: "back.out(1.6)" });
        if (rippleRef.current) {
          gsap.fromTo(
            rippleRef.current,
            { scale: 0, opacity: 0.4 },
            { scale: 2.2, opacity: 0, duration: 0.6, ease: "sine.out" }
          );
        }
      }

      window.addEventListener("pointermove", handleWindowMove);
      wrapper.addEventListener("pointerenter", handleEnter);
      wrapper.addEventListener("pointermove", handleMove);
      wrapper.addEventListener("pointerleave", handleLeave);
      wrapper.addEventListener("pointerdown", handleDown);
      wrapper.addEventListener("pointerup", handleUp);
      wrapper.addEventListener("pointercancel", handleUp);

      return () => {
        breathe.kill();
        window.removeEventListener("pointermove", handleWindowMove);
        wrapper.removeEventListener("pointerenter", handleEnter);
        wrapper.removeEventListener("pointermove", handleMove);
        wrapper.removeEventListener("pointerleave", handleLeave);
        wrapper.removeEventListener("pointerdown", handleDown);
        wrapper.removeEventListener("pointerup", handleUp);
        wrapper.removeEventListener("pointercancel", handleUp);
      };
    },
    { dependencies: [reducedMotion, coarsePointer] }
  );

  useEffect(() => {
    if (reducedMotion) return;
    return energyBus.on("cta-arrival", () => {
      if (glowRef.current) {
        gsap
          .timeline()
          .to(glowRef.current, { opacity: 1, scale: 1.04, duration: 0.7, ease: "sine.out" })
          .to(glowRef.current, { opacity: 0, scale: 0.94, duration: 0.9, ease: "sine.in" });
      }
      if (borderGlowRef.current) {
        gsap
          .timeline()
          .to(borderGlowRef.current, { opacity: 0.6, duration: 0.6, ease: "sine.out" })
          .to(borderGlowRef.current, { opacity: 0.14, duration: 1.0, ease: "sine.in" });
      }
    });
  }, [reducedMotion]);

  return (
    <span ref={wrapperRef} className={cn("relative inline-flex [transform-style:preserve-3d]", className)}>
      <span
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full opacity-0 shadow-[var(--shadow-glow-accent)]"
      />
      <span
        ref={borderGlowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_1px_rgba(79,209,224,0.4),inset_0_0_18px_-2px_rgba(126,227,232,0.45)]"
      />
      <span
        ref={sheenRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-white/0 via-white/25 to-white/0 opacity-0"
      />
      <span
        ref={rippleRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full bg-accent-400/30 opacity-0"
      />
      {children}
    </span>
  );
}
