"use client";

import { type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointerMotion } from "@/hooks/usePointerMotion";
import { useDeviceCapability } from "@/hooks/useDeviceCapability";

const MAX_MOUSE_TILT = THREE.MathUtils.degToRad(2); // spec's hard cap
const BASE_Z = 10;
const DOLLY_DISTANCE = 1.6; // how far the camera pushes forward across the Hero's own scroll range
const SCROLL_PITCH = THREE.MathUtils.degToRad(1.3); // Module 9: tiny scroll-driven downward pitch
const SCROLL_DRIFT_X = 0.12; // Module 9: small scroll-driven horizontal drift
const INTRO_DOLLY_PUSH = 0.9; // Hero Intro Redesign: how far back the camera starts
const INTRO_DOLLY_DURATION = 8; // seconds — spans the brand moment + headline reveal

/**
 * Module 4 (+ Module 9's scroll terms): the camera never sits still. Four
 * motions layer together, all eased (never linear, never a snap):
 *  - a near-invisible continuous "breathing" drift, so the scene is never
 *    literally static even before any interaction,
 *  - a slow forward dolly + tiny downward pitch + small horizontal drift,
 *    all driven by `scrollProgress` (Module 9: shared, pre-eased — see
 *    hooks/useHeroScrollProgress.ts — so this never has to shape scroll
 *    input itself, just apply it),
 *  - a subtle mouse-reactive tilt with inertia (max 2°, damped toward its
 *    target rather than snapping).
 *
 * Scroll and mouse reactivity are additive, separate channels (scroll
 * drives position.x/rotation.x, mouse drives rotation.x/y at a much
 * smaller cap) — composing instead of fighting for the same axis.
 *
 * Layered depth parallax (foreground moves more than background) isn't
 * hand-coded here — it falls out for free from a real 3D camera moving
 * through the depth groups Module 2 already placed at different Z, further
 * reinforced by Module 9's own per-layer scroll terms in
 * hero-background-controller.tsx and growth-core.tsx.
 *
 * Module 10: the autonomous breathing/drift amplitude is scaled by
 * `openingProgress`, so the camera starts nearly still and gradually
 * begins its "very slow, very elegant" motion — never the dolly's resting
 * base, and never the user-initiated mouse tilt or scroll terms, which
 * only ever happen after the opening has already played out.
 *
 * Hero Intro Redesign: a separate, longer (~8s) time-based creep
 * (`introOffset`) starts the camera slightly further back and eases it
 * into its resting dolly position — spans the whole brand-moment +
 * headline lead-in, not just Module 10's faster environment fade, so the
 * camera keeps "advancing slowly" the entire time text is building.
 */
function easeOutCubic(t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function CameraController({
  scrollProgress,
  openingProgress,
}: {
  scrollProgress: RefObject<number>;
  openingProgress: RefObject<number>;
}) {
  const pointer = usePointerMotion();
  const { reducedMotion } = useDeviceCapability();

  useFrame((state, delta) => {
    if (reducedMotion) return; // camera holds its static Module-1 position
    const camera = state.camera;
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.pow(0.0025, delta); // framerate-independent easing factor
    const scroll = scrollProgress.current;
    const opening = openingProgress.current;

    const breathe = Math.sin(t * 0.04) * 0.06 * opening;
    const introOffset = INTRO_DOLLY_PUSH * (1 - easeOutCubic(t / INTRO_DOLLY_DURATION));
    const dollyTarget = BASE_Z - scroll * DOLLY_DISTANCE + breathe + introOffset;
    const driftX = Math.sin(t * 0.03) * 0.15 * opening + scroll * SCROLL_DRIFT_X;
    const driftY = Math.cos(t * 0.025) * 0.1 * opening;
    const targetRotX = pointer.current.y * MAX_MOUSE_TILT + scroll * SCROLL_PITCH;
    const targetRotY = -pointer.current.x * MAX_MOUSE_TILT;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, dollyTarget, damp * 0.6);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, driftX, damp * 0.4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, driftY, damp * 0.4);
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, targetRotX, damp * 0.5);
    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, targetRotY, damp * 0.5);
  });

  return null;
}
