"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GrowthCoreEdge, GrowthCoreNode } from "@/lib/growth-core-network";
import { buildAdjacency, findAnchorNode } from "@/lib/growth-core-network";
import { usePointerMotion } from "@/hooks/usePointerMotion";
import { useDeviceCapability } from "@/hooks/useDeviceCapability";
import { energyBus } from "@/lib/energy-events";
import { energyFlowVertexShader, energyFlowFragmentShader } from "@/shaders/energy-flow";

const POOL_SIZE = 26;
const POOL_SIZE_LOW_POWER = 14;
const NETWORK_EXTENT_X = 3.2;
const NETWORK_EXTENT_Y = 2.4;
const MOUSE_RADIUS = 0.9;
const SPLIT_CHANCE = 0.35;

type Pulse = {
  path: number[];
  hopIndex: number;
  hopProgress: number;
  hopBaseDuration: number;
  speedFreq: number;
  speedPhase: number;
  isCta: boolean;
  arrivalGlow: number;
};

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

function dist(a: [number, number, number], b: [number, number, number]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function neighborsOf(node: number, adjacency: number[][], edges: GrowthCoreEdge[]): number[] {
  return adjacency[node].map((edgeIdx) => {
    const e = edges[edgeIdx];
    return e.a === node ? e.b : e.a;
  });
}

/** A randomized walk of `hops` edges, never immediately backtracking. */
function walkRandom(
  start: number,
  hops: number,
  adjacency: number[][],
  edges: GrowthCoreEdge[],
  rand: () => number
): number[] {
  const path = [start];
  let current = start;
  let prev = -1;
  for (let i = 0; i < hops; i++) {
    const options = neighborsOf(current, adjacency, edges).filter((n) => n !== prev);
    if (!options.length) break;
    const choice = options[Math.floor(rand() * options.length)];
    path.push(choice);
    prev = current;
    current = choice;
  }
  return path.length > 1 ? path : [start, start];
}

/** A greedy walk toward `target`, mostly taking the closest hop but with
 * occasional randomness so every CTA-bound pulse doesn't retrace the exact
 * same path. */
function walkToward(
  start: number,
  target: number,
  adjacency: number[][],
  edges: GrowthCoreEdge[],
  nodes: GrowthCoreNode[],
  maxHops: number,
  rand: () => number
): number[] {
  const path = [start];
  let current = start;
  for (let i = 0; i < maxHops && current !== target; i++) {
    const options = neighborsOf(current, adjacency, edges).filter(
      (n) => n === target || !path.includes(n)
    );
    if (!options.length) break;
    options.sort(
      (a, b) => dist(nodes[a].position, nodes[target].position) - dist(nodes[b].position, nodes[target].position)
    );
    const choice = options.length > 1 && rand() < 0.25 ? options[1] : options[0];
    path.push(choice);
    current = choice;
  }
  return path.length > 1 ? path : [start, start];
}

function spawnAmbient(
  from: number,
  adjacency: number[][],
  edges: GrowthCoreEdge[],
  rand: () => number
): Pulse {
  const hops = 2 + Math.floor(rand() * 4); // 2-5 hops
  return {
    path: walkRandom(from, hops, adjacency, edges, rand),
    hopIndex: 0,
    hopProgress: 0,
    hopBaseDuration: 0.7 + rand() * 0.9,
    speedFreq: 0.15 + rand() * 0.35,
    speedPhase: rand() * Math.PI * 2,
    isCta: false,
    arrivalGlow: 1,
  };
}

function spawnCta(
  from: number,
  anchor: number,
  adjacency: number[][],
  edges: GrowthCoreEdge[],
  nodes: GrowthCoreNode[],
  rand: () => number
): Pulse {
  return {
    path: walkToward(from, anchor, adjacency, edges, nodes, 8, rand),
    hopIndex: 0,
    hopProgress: 0,
    hopBaseDuration: 0.6 + rand() * 0.6,
    speedFreq: 0.2 + rand() * 0.3,
    speedPhase: rand() * Math.PI * 2,
    isCta: true,
    arrivalGlow: 1,
  };
}

function pulseOverallProgress(p: Pulse) {
  return p.path.length > 1 ? (p.hopIndex + p.hopProgress) / (p.path.length - 1) : 1;
}

/**
 * Module 6 — Intelligent Energy Flow. Evolves the Module 3 pulse pool from
 * single-edge hops into multi-hop graph walks with organic tempo, mouse
 * proximity, occasional splits, and irregular CTA-bound pulses that notify
 * the 2D layer via `energyBus`. Still one fixed-size pool / one
 * `THREE.Points` draw call regardless of network size.
 *
 * Module 10: `openingProgress` fades the shared `uOpening` uniform in from
 * 0 — "energy begins flowing" as the system comes online, not present at
 * mount.
 */
export function GrowthCoreEnergyPulses({
  nodes,
  edges,
  openingProgress,
}: {
  nodes: GrowthCoreNode[];
  edges: GrowthCoreEdge[];
  openingProgress?: RefObject<number>;
}) {
  const { reducedMotion, isLowPower } = useDeviceCapability();
  const pointer = usePointerMotion();
  const poolSize = isLowPower ? POOL_SIZE_LOW_POWER : POOL_SIZE;
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const graph = useMemo(() => {
    const adjacency = buildAdjacency(edges, nodes.length);
    const anchor = findAnchorNode(nodes);
    return { adjacency, anchor };
  }, [nodes, edges]);

  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const pulsesRef = useRef<Pulse[]>([]);
  const rngRef = useRef<(() => number) | null>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const nextCtaTimeRef = useRef(4);
  const nextSplitAllowedRef = useRef(0);

  useLayoutEffect(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(poolSize * 3), 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(poolSize), 1));
    geo.setAttribute("aOpacity", new THREE.BufferAttribute(new Float32Array(poolSize), 1));
    geometryRef.current = geo;

    const rand = mulberry32(9001);
    rngRef.current = rand;
    nextCtaTimeRef.current = 4 + rand() * 5;
    pulsesRef.current = Array.from({ length: poolSize }, () => {
      const start = Math.floor(rand() * nodes.length);
      return spawnAmbient(start, graph.adjacency, edges, rand);
    });

    const positions = geo.attributes.position as THREE.BufferAttribute;
    const sizes = geo.attributes.aSize as THREE.BufferAttribute;
    const opacities = geo.attributes.aOpacity as THREE.BufferAttribute;
    pulsesRef.current.forEach((p, i) => {
      const n = nodes[p.path[0]].position;
      positions.setXYZ(i, n[0], n[1], n[2]);
      sizes.setX(i, reducedMotion ? 0.04 : 0.05);
      opacities.setX(i, reducedMotion ? 0.25 : 0.5);
    });
    positions.needsUpdate = true;
    sizes.needsUpdate = true;
    opacities.needsUpdate = true;

    if (pointsRef.current) pointsRef.current.geometry = geo;
  }, [nodes, edges, graph, poolSize, reducedMotion]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const geo = geometryRef.current;
    const rand = rngRef.current;
    if (!geo || !rand || !edges.length) return;
    const t = clock.elapsedTime;
    const { adjacency, anchor } = graph;
    if (materialRef.current) materialRef.current.uniforms.uOpening.value = openingProgress?.current ?? 1;

    const positions = geo.attributes.position as THREE.BufferAttribute;
    const sizes = geo.attributes.aSize as THREE.BufferAttribute;
    const opacities = geo.attributes.aOpacity as THREE.BufferAttribute;

    // Irregular CTA-bound pulse: steal whichever pulse is closest to its own
    // natural respawn so the reassignment reads as a continuation, not a pop.
    if (t >= nextCtaTimeRef.current) {
      let stealIdx = 0;
      let best = -1;
      pulsesRef.current.forEach((p, j) => {
        const progress = pulseOverallProgress(p);
        if (progress > best) {
          best = progress;
          stealIdx = j;
        }
      });
      const fromNode = pulsesRef.current[stealIdx].path[pulsesRef.current[stealIdx].hopIndex];
      pulsesRef.current[stealIdx] = spawnCta(fromNode, anchor, adjacency, edges, nodes, rand);
      nextCtaTimeRef.current = t + 6 + rand() * 10;
    }

    pulsesRef.current.forEach((pulse, i) => {
      pulse.arrivalGlow *= Math.exp(-delta * 4);

      const node = pulse.path[pulse.hopIndex];
      const nextNode = pulse.path[Math.min(pulse.hopIndex + 1, pulse.path.length - 1)];
      const a = nodes[node].position;
      const b = nodes[nextNode].position;
      const eased = easeInOutQuad(pulse.hopProgress);
      const px = a[0] + (b[0] - a[0]) * eased;
      const py = a[1] + (b[1] - a[1]) * eased;

      const dx = px / NETWORK_EXTENT_X - pointer.current.x * 2;
      const dy = py / NETWORK_EXTENT_Y + pointer.current.y * 2;
      const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / MOUSE_RADIUS);
      const mouseBoost = proximity * proximity;

      const speedWave = 0.5 + 0.5 * Math.sin(t * pulse.speedFreq + pulse.speedPhase);
      const speedMul = 0.25 + 0.95 * speedWave * speedWave;
      pulse.hopProgress += delta * (1 / pulse.hopBaseDuration) * speedMul * (1 + mouseBoost * 0.4);

      if (pulse.hopProgress >= 1 && pulse.path.length > 1) {
        pulse.hopProgress = 0;
        pulse.hopIndex++;
        pulse.arrivalGlow = 1;
        const arrivedNode = pulse.path[pulse.hopIndex];
        const isFinal = pulse.hopIndex >= pulse.path.length - 1;

        energyBus.emit("burst");

        if (isFinal) {
          if (pulse.isCta) energyBus.emit("cta-arrival");
          pulsesRef.current[i] = spawnAmbient(arrivedNode, adjacency, edges, rand);
        } else if (
          !pulse.isCta &&
          adjacency[arrivedNode].length >= 2 &&
          t >= nextSplitAllowedRef.current &&
          rand() < SPLIT_CHANCE
        ) {
          nextSplitAllowedRef.current = t + 1.5 + rand() * 2;
          let stealIdx = -1;
          let best = -1;
          pulsesRef.current.forEach((p, j) => {
            if (j === i) return;
            const progress = pulseOverallProgress(p);
            if (progress > best) {
              best = progress;
              stealIdx = j;
            }
          });
          if (stealIdx >= 0) pulsesRef.current[stealIdx] = spawnAmbient(arrivedNode, adjacency, edges, rand);
        }
      }

      const rp = pulsesRef.current[i];
      const rNode = rp.path[Math.min(rp.hopIndex, rp.path.length - 1)];
      const rNext = rp.path[Math.min(rp.hopIndex + 1, rp.path.length - 1)];
      const ra = nodes[rNode].position;
      const rb = nodes[rNext].position;
      const rEased = easeInOutQuad(rp.hopProgress);
      positions.setXYZ(
        i,
        ra[0] + (rb[0] - ra[0]) * rEased,
        ra[1] + (rb[1] - ra[1]) * rEased,
        ra[2] + (rb[2] - ra[2]) * rEased
      );
      sizes.setX(i, 0.045 + rp.arrivalGlow * 0.02 + mouseBoost * 0.012);
      opacities.setX(i, Math.min(1, 0.45 + rp.arrivalGlow * 0.45 + mouseBoost * 0.25));
    });

    positions.needsUpdate = true;
    sizes.needsUpdate = true;
    opacities.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={energyFlowVertexShader}
        fragmentShader={energyFlowFragmentShader}
        uniforms={useMemo(() => ({ uColor: { value: new THREE.Color("#c8f5f8") }, uOpening: { value: 1 } }), [])}
        transparent
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
