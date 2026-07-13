"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { beamVertexShader, beamFragmentShader } from "@/shaders/volumetric-beam";

const BEAMS = [
  { position: [-3, 2, -10] as [number, number, number], rotation: [0.1, 0, 0.3] as [number, number, number], scale: [0.6, 14, 1] as [number, number, number], phase: 0 },
  { position: [4, -1.5, -18] as [number, number, number], rotation: [-0.15, 0, -0.2] as [number, number, number], scale: [0.5, 18, 1] as [number, number, number], phase: 2.1 },
  { position: [0.5, 3, -26] as [number, number, number], rotation: [0.05, 0, 0.1] as [number, number, number], scale: [0.8, 22, 1] as [number, number, number], phase: 4.2 },
];

/**
 * Near-invisible volumetric-looking light beams — cheap alpha-blended
 * planes (no real raymarching), each fading out along its own length/width
 * via the shader itself. "Think luxury, no sci-fi lasers": slow,
 * barely-there, breathing.
 */
export function VolumetricBeams() {
  const groupRef = useRef<THREE.Group>(null);
  const materials = useMemo(
    () =>
      BEAMS.map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: beamVertexShader,
            fragmentShader: beamFragmentShader,
            uniforms: { uColor: { value: new THREE.Color("#7ee3e8") }, uOpacity: { value: 0.015 } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
      ),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    materials.forEach((mat, i) => {
      mat.uniforms.uOpacity.value = 0.012 + Math.sin(t * 0.1 + BEAMS[i].phase) * 0.006 + 0.006;
    });
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        child.rotation.z = BEAMS[i].rotation[2] + Math.sin(t * 0.05 + BEAMS[i].phase) * 0.03;
      });
    }
  });

  return (
    <group ref={groupRef}>
      {BEAMS.map((beam, i) => (
        <mesh key={i} position={beam.position} rotation={beam.rotation} scale={beam.scale} material={materials[i]}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
}
