"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VolumetricBeams } from "@/components/cinematic/volumetric-beams";

const ACCENT_LIGHTS = [
  { basePos: [-2.5, 1.5, -6] as [number, number, number], speed: 0.12, phase: 0 },
  { basePos: [3, -1, -12] as [number, number, number], speed: 0.09, phase: 2.4 },
  { basePos: [-1, -2, -20] as [number, number, number], speed: 0.07, phase: 4.8 },
];

/**
 * Module 5: layered cinematic lighting for the Hero's 3D scene only (per
 * the user's explicit scope confirmation — the 2D sections are untouched).
 * Ambient (deep blue, barely visible) + key + rim from Module 2, now with
 * a very slow "breathing" intensity variation (never a flash, never a
 * pulse) plus small drifting accent lights and near-invisible volumetric
 * beams. Same palette throughout — no new colors.
 *
 * Module 9 adds one more, additive term: as scrollProgress rises, ambient
 * dims and key/rim brighten very slightly (net: a small contrast increase)
 * -- "lighting evolves during scroll... almost invisible," same tiny
 * amplitude class as the existing breathing itself, layered on top of it
 * rather than replacing it.
 *
 * Module 10: `openingProgress` multiplies each light's *base* breathing
 * formula (never the scroll term, which should only ever apply once the
 * light is already on) — "ambient light slowly fades in" instead of
 * being fully lit from frame 1.
 */
export function Lighting({
  scrollProgress,
  openingProgress,
}: {
  scrollProgress?: RefObject<number>;
  openingProgress?: RefObject<number>;
}) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const accentRefs = useRef<(THREE.PointLight | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const scroll = scrollProgress?.current ?? 0;
    const opening = openingProgress?.current ?? 1;
    if (ambientRef.current) ambientRef.current.intensity = (0.15 + Math.sin(t * 0.05) * 0.03) * opening - scroll * 0.03;
    if (keyRef.current) keyRef.current.intensity = (0.35 + Math.sin(t * 0.04 + 1.2) * 0.05) * opening + scroll * 0.04;
    if (rimRef.current) rimRef.current.intensity = (0.2 + Math.sin(t * 0.035 + 2.4) * 0.04) * opening + scroll * 0.03;

    accentRefs.current.forEach((light, i) => {
      if (!light) return;
      const cfg = ACCENT_LIGHTS[i];
      light.position.set(
        cfg.basePos[0] + Math.sin(t * cfg.speed + cfg.phase) * 1.2,
        cfg.basePos[1] + Math.cos(t * cfg.speed * 0.8 + cfg.phase) * 0.8,
        cfg.basePos[2]
      );
      light.intensity = (0.12 + Math.sin(t * 0.15 + cfg.phase) * 0.06) * opening;
    });
  });

  return (
    <>
      <ambientLight ref={ambientRef} color="#123A5A" intensity={0.15} />
      <directionalLight ref={keyRef} color="#7ee3e8" intensity={0.35} position={[2, 3, 5]} />
      <directionalLight ref={rimRef} color="#4fd1e0" intensity={0.2} position={[-3, -1, -4]} />
      {ACCENT_LIGHTS.map((cfg, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            accentRefs.current[i] = el;
          }}
          color="#7ee3e8"
          intensity={0.12}
          distance={8}
          decay={2}
          position={cfg.basePos}
        />
      ))}
      <VolumetricBeams />
    </>
  );
}
