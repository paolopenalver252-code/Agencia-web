"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { particlesVertexShader, particlesFragmentShader } from "@/shaders/particles";
import { useDeviceCapability } from "@/hooks/useDeviceCapability";
import { energyBus } from "@/lib/energy-events";

const NEAR_Z = -2;
const FAR_Z = -50;
const TARGET_DISTANCE = 10; // matches the camera's z position in scene-canvas.tsx

// Deterministic PRNG (not Math.random) so geometry generation stays a pure
// function of its inputs — same output every render, no reshuffling
// flicker if this component ever re-renders for an unrelated reason.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Thousands of tiny, dim, independently-drifting particles — the
 * "background particles" from the Module 2 spec. One draw call
 * (THREE.Points) regardless of count. XY spread scales with each
 * particle's own distance from the camera (via the R3F `viewport` helper,
 * which reports frustum size at the camera's target distance) so the
 * field fills the frame at every depth instead of clustering into a
 * narrow column at the far plane. Size/speed/opacity correlate with depth
 * (closer = bigger/faster/more opaque) — very low opacity throughout,
 * "barely there" per the spec, not a visible dust storm.
 *
 * Module 9: each particle's own depth (already computed here, previously
 * discarded) is now stored as an `aDepth` attribute so the shader can give
 * near particles a real, per-particle scroll parallax — see
 * shaders/particles.ts. `scrollVelocity` feeds the same size/opacity-boost
 * mechanism `uBurst` already uses, for "particles react slightly to scroll
 * velocity." Module 10: `openingProgress` multiplies final opacity so
 * particles fade in from invisible — "particles start moving" reads as a
 * real onset, not motion that was simply always there.
 */
export function ParticleField({
  scrollProgress,
  scrollVelocity,
  openingProgress,
}: {
  scrollProgress?: RefObject<number>;
  scrollVelocity?: RefObject<number>;
  openingProgress?: RefObject<number>;
} = {}) {
  const { isLowPower } = useDeviceCapability();
  const { viewport } = useThree((state) => ({ viewport: state.viewport }));
  const count = isLowPower ? 700 : 2200;
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const burstRef = useRef(0);

  // Module 6: a very subtle, brief brightness tick whenever a notable energy
  // pulse arrives somewhere in the Growth Core — reinforces the illusion
  // that the particles and the pulses share one environment, without
  // needing per-particle spatial proximity to a pulse's world position.
  useEffect(() => energyBus.on("burst", () => { burstRef.current = 1; }), []);

  const geometry = useMemo(() => {
    const rand = mulberry32(1337 + count);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const opacities = new Float32Array(count);
    const depths = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const z = NEAR_Z + rand() * (FAR_Z - NEAR_Z);
      const depthT = (z - NEAR_Z) / (FAR_Z - NEAR_Z); // 0 = near, 1 = far
      const dist = TARGET_DISTANCE - z;
      const scale = (dist / TARGET_DISTANCE) * 1.15; // slight overscan past frame edges
      positions[i * 3] = (rand() - 0.5) * viewport.width * scale;
      positions[i * 3 + 1] = (rand() - 0.5) * viewport.height * scale;
      positions[i * 3 + 2] = z;
      sizes[i] = (0.12 + (1 - depthT) * 0.3) * (0.6 + rand() * 0.8);
      phases[i] = rand() * Math.PI * 2;
      speeds[i] = (0.015 + rand() * 0.03) * (1 - depthT * 0.5);
      opacities[i] = (0.006 + (1 - depthT) * 0.016) * (0.4 + rand() * 0.6);
      depths[i] = depthT;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aOpacity", new THREE.BufferAttribute(opacities, 1));
    geo.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));
    return geo;
  }, [count, viewport.width, viewport.height]);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
      burstRef.current *= Math.exp(-delta * 2.5);
      materialRef.current.uniforms.uBurst.value = burstRef.current;
      materialRef.current.uniforms.uScrollProgress.value = scrollProgress?.current ?? 0;
      materialRef.current.uniforms.uScrollVel.value = scrollVelocity?.current ?? 0;
      materialRef.current.uniforms.uOpening.value = openingProgress?.current ?? 1;
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particlesVertexShader}
        fragmentShader={particlesFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uBurst: { value: 0 },
          uScrollProgress: { value: 0 },
          uScrollVel: { value: 0 },
          uOpening: { value: 1 },
          uColor: { value: new THREE.Color("#7ee3e8") },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
