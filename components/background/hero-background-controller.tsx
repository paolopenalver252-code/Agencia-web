"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ParticleField } from "@/components/background/particle-field";
import { GrowthCore } from "@/components/cinematic/growth-core/growth-core";

const FOG_COLOR_START = "#0b0f14"; // this scene's own resting color
const FOG_COLOR_END = "#05070b"; // matches --color-void — the next DOM section's resting background
const FOG_DENSITY_START = 0.035;
const FOG_DENSITY_END = 0.09;

/**
 * Module 2: the Hero's atmosphere. Deliberately separate from the
 * site-wide `components/effects/atmosphere.tsx`, which this does not
 * touch or replace — this only lives inside the Hero's own Canvas.
 *
 * The four depth "layers" the spec asks for (foreground/midground/
 * background/atmosphere) are empty `<group>` scaffolds here, each with
 * its own slow autonomous drift at a different speed — Module 3's Growth
 * Core mounts into one of these later. Only fog + the particle field
 * occupy them for now.
 *
 * Module 9: this is also where the Hero dissolves into the next DOM
 * section instead of cutting into it. As `scrollProgress` rises, the fog
 * thickens *and* its color (plus the scene's own background) lerps from
 * this scene's resting color toward the next section's actual resting
 * background — real depth-compression (distant geometry vanishes into
 * mist earlier) that also happens to make the eventual hard DOM cut
 * underneath land on matching colors instead of a visible seam.
 */
export function HeroBackgroundController({
  scrollProgress,
  scrollVelocity,
  openingProgress,
}: {
  scrollProgress?: RefObject<number>;
  scrollVelocity?: RefObject<number>;
  openingProgress?: RefObject<number>;
}) {
  const foregroundRef = useRef<THREE.Group>(null);
  const midgroundRef = useRef<THREE.Group>(null);
  const backgroundRef = useRef<THREE.Group>(null);
  const atmosphereRef = useRef<THREE.Group>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const scene = useThree((state) => state.scene);

  const startColor = useMemo(() => new THREE.Color(FOG_COLOR_START), []);
  const endColor = useMemo(() => new THREE.Color(FOG_COLOR_END), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (foregroundRef.current) foregroundRef.current.rotation.z = Math.sin(t * 0.05) * 0.01;
    if (midgroundRef.current) midgroundRef.current.rotation.z = Math.sin(t * 0.03) * 0.015;
    if (backgroundRef.current) backgroundRef.current.rotation.z = Math.sin(t * 0.015) * 0.02;
    if (atmosphereRef.current) atmosphereRef.current.rotation.z = Math.sin(t * 0.008) * 0.025;

    const scroll = scrollProgress?.current ?? 0;
    if (fogRef.current) {
      fogRef.current.density = THREE.MathUtils.lerp(FOG_DENSITY_START, FOG_DENSITY_END, scroll);
      fogRef.current.color.lerpColors(startColor, endColor, scroll);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.lerpColors(startColor, endColor, scroll);
    }
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={[FOG_COLOR_START, FOG_DENSITY_START]} />
      <color attach="background" args={[FOG_COLOR_START]} />

      <group ref={foregroundRef} position={[0, 0, 4]} />
      <group ref={midgroundRef} position={[4.5, 0.3, -14]}>
        <GrowthCore scrollProgress={scrollProgress} openingProgress={openingProgress} />
      </group>
      <group ref={backgroundRef} position={[0, 0, -20]} />
      <group ref={atmosphereRef} position={[0, 0, -35]} />

      {/* Spans its own near→far depth range relative to the camera directly
          (not nested under `atmosphereRef`) so it fills the frame at every
          depth instead of clustering at one fixed offset. */}
      <ParticleField scrollProgress={scrollProgress} scrollVelocity={scrollVelocity} openingProgress={openingProgress} />
    </>
  );
}
