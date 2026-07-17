"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GrowthCoreEdge, GrowthCoreNode } from "@/lib/growth-core-network";

const BASE_OPACITY = 0.55;

/**
 * All connections render as one `LineSegments` draw call. Thin, elegant,
 * varying opacity/length/angle per edge — never a uniform grid.
 *
 * Module 10: `openingProgress` fades the shared material's base opacity in
 * from 0 — "connections illuminate" as the system comes online, instead of
 * being fully visible from frame 1.
 */
export function GrowthCoreConnections({
  nodes,
  edges,
  openingProgress,
}: {
  nodes: GrowthCoreNode[];
  edges: GrowthCoreEdge[];
  openingProgress?: RefObject<number>;
}) {
  const materialRef = useRef<THREE.LineBasicMaterial>(null);

  useFrame(() => {
    if (materialRef.current) materialRef.current.opacity = BASE_OPACITY * (openingProgress?.current ?? 1);
  });

  const geometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 2 * 3);
    const colors = new Float32Array(edges.length * 2 * 3);
    const base = new THREE.Color("#4fd1e0");

    edges.forEach((edge, i) => {
      const a = nodes[edge.a];
      const b = nodes[edge.b];
      positions.set(a.position, i * 6);
      positions.set(b.position, i * 6 + 3);
      const alphaA = 0.5 - a.distanceFromCenter * 0.35;
      const alphaB = 0.5 - b.distanceFromCenter * 0.35;
      const colorA = base.clone().multiplyScalar(alphaA);
      const colorB = base.clone().multiplyScalar(alphaB);
      colors.set([colorA.r, colorA.g, colorA.b], i * 6);
      colors.set([colorB.r, colorB.g, colorB.b], i * 6 + 3);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [nodes, edges]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial ref={materialRef} vertexColors transparent opacity={BASE_OPACITY} toneMapped={false} />
    </lineSegments>
  );
}
