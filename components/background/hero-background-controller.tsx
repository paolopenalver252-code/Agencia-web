"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ParticleField } from "@/components/background/particle-field";
import { GrowthCore } from "@/components/cinematic/growth-core/growth-core";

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
 */
export function HeroBackgroundController() {
  const foregroundRef = useRef<THREE.Group>(null);
  const midgroundRef = useRef<THREE.Group>(null);
  const backgroundRef = useRef<THREE.Group>(null);
  const atmosphereRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (foregroundRef.current) foregroundRef.current.rotation.z = Math.sin(t * 0.05) * 0.01;
    if (midgroundRef.current) midgroundRef.current.rotation.z = Math.sin(t * 0.03) * 0.015;
    if (backgroundRef.current) backgroundRef.current.rotation.z = Math.sin(t * 0.015) * 0.02;
    if (atmosphereRef.current) atmosphereRef.current.rotation.z = Math.sin(t * 0.008) * 0.025;
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#0b0f14", 0.035]} />
      <color attach="background" args={["#0b0f14"]} />

      <group ref={foregroundRef} position={[0, 0, 4]} />
      <group ref={midgroundRef} position={[4.5, 0.3, -14]}>
        <GrowthCore />
      </group>
      <group ref={backgroundRef} position={[0, 0, -20]} />
      <group ref={atmosphereRef} position={[0, 0, -35]} />

      {/* Spans its own near→far depth range relative to the camera directly
          (not nested under `atmosphereRef`) so it fills the frame at every
          depth instead of clustering at one fixed offset. */}
      <ParticleField />
    </>
  );
}
