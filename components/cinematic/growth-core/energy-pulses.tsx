"use client";

import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GrowthCoreEdge, GrowthCoreNode } from "@/lib/growth-core-network";

const POOL_SIZE = 26;

type Pulse = { edge: number; start: number; duration: number; reverse: boolean };

function easeInOutQuad(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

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

function spawnPulse(now: number, edgeCount: number, rand: () => number): Pulse {
  return {
    edge: Math.floor(rand() * edgeCount),
    start: now,
    duration: 0.8 + rand() * 1.4,
    reverse: rand() > 0.5,
  };
}

/**
 * Directional energy pulses traveling along the network's edges —
 * accelerate/slow via easing, never uniform speed, never repeating the
 * exact same pattern. A fixed-size pool (not one per edge) keeps this
 * cheap regardless of network size.
 *
 * All mutable R3F state (the geometry, the pulse pool, the PRNG) lives on
 * refs set up once in a layout effect, and is only ever touched again from
 * inside `useFrame` — never during render — to satisfy React's purity
 * rules while keeping the imperative-mutation pattern R3F itself expects.
 */
export function GrowthCoreEnergyPulses({
  nodes,
  edges,
}: {
  nodes: GrowthCoreNode[];
  edges: GrowthCoreEdge[];
}) {
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const pulsesRef = useRef<Pulse[]>([]);
  const rngRef = useRef<(() => number) | null>(null);
  const pointsRef = useRef<THREE.Points>(null);

  useLayoutEffect(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(POOL_SIZE * 3), 3));
    geometryRef.current = geo;
    const rand = mulberry32(9001);
    rngRef.current = rand;
    pulsesRef.current = Array.from({ length: POOL_SIZE }, () => spawnPulse(0, edges.length, rand));
    if (pointsRef.current) pointsRef.current.geometry = geo;
  }, [edges.length]);

  useFrame(({ clock }) => {
    const geo = geometryRef.current;
    const rand = rngRef.current;
    if (!geo || !rand || !edges.length) return;
    const t = clock.elapsedTime;
    const positions = geo.attributes.position as THREE.BufferAttribute;

    pulsesRef.current.forEach((pulse, i) => {
      let progress = (t - pulse.start) / pulse.duration;
      if (progress >= 1) {
        pulsesRef.current[i] = spawnPulse(t, edges.length, rand);
        progress = 0;
      }
      const eased = easeInOutQuad(Math.max(0, progress));
      const tt = pulse.reverse ? 1 - eased : eased;
      const edge = edges[pulse.edge];
      const a = nodes[edge.a].position;
      const b = nodes[edge.b].position;
      positions.setXYZ(
        i,
        a[0] + (b[0] - a[0]) * tt,
        a[1] + (b[1] - a[1]) * tt,
        a[2] + (b[2] - a[2]) * tt
      );
    });
    positions.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <pointsMaterial
        size={0.045}
        color="#c8f5f8"
        transparent
        opacity={0.85}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
