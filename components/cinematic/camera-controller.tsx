"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { usePointerMotion } from "@/hooks/usePointerMotion";
import { useDeviceCapability } from "@/hooks/useDeviceCapability";

const MAX_MOUSE_TILT = THREE.MathUtils.degToRad(2); // spec's hard cap
const BASE_Z = 10;
const DOLLY_DISTANCE = 1.6; // how far the camera pushes forward across the Hero's own scroll range

/**
 * Module 4: the camera never sits still. Three motions layer together,
 * all eased (never linear, never a snap):
 *  - a near-invisible continuous "breathing" drift, so the scene is never
 *    literally static even before any interaction,
 *  - a slow forward dolly tied to scroll through the Hero's own first
 *    viewport — scoped to the SAME Lenis-driven ScrollTrigger the 2D Hero
 *    already uses (`heroRef`), not a second scroll listener,
 *  - a subtle mouse-reactive tilt with inertia (max 2°, damped toward its
 *    target rather than snapping).
 *
 * Layered depth parallax (foreground moves more than background) isn't
 * hand-coded here — it falls out for free from a real 3D camera moving
 * through the depth groups Module 2 already placed at different Z.
 */
export function CameraController({ heroRef }: { heroRef?: RefObject<HTMLElement | null> }) {
  const pointer = usePointerMotion();
  const { reducedMotion } = useDeviceCapability();
  const scrollProgress = useRef(0);

  useEffect(() => {
    if (!heroRef?.current) return;
    const trigger = ScrollTrigger.create({
      trigger: heroRef.current,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        scrollProgress.current = self.progress;
      },
    });
    return () => trigger.kill();
  }, [heroRef]);

  useFrame((state, delta) => {
    if (reducedMotion) return; // camera holds its static Module-1 position
    const camera = state.camera;
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.pow(0.0025, delta); // framerate-independent easing factor

    const breathe = Math.sin(t * 0.04) * 0.06;
    const dollyTarget = BASE_Z - scrollProgress.current * DOLLY_DISTANCE + breathe;
    const driftX = Math.sin(t * 0.03) * 0.15;
    const driftY = Math.cos(t * 0.025) * 0.1;
    const targetRotX = pointer.current.y * MAX_MOUSE_TILT;
    const targetRotY = -pointer.current.x * MAX_MOUSE_TILT;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, dollyTarget, damp * 0.6);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, driftX, damp * 0.4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, driftY, damp * 0.4);
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, targetRotX, damp * 0.5);
    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, targetRotY, damp * 0.5);
  });

  return null;
}
