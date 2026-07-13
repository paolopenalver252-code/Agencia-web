"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { GrowthCoreEdge, GrowthCoreNode } from "@/lib/growth-core-network";

/**
 * All connections render as one `LineSegments` draw call. Thin, elegant,
 * varying opacity/length/angle per edge — never a uniform grid.
 */
export function GrowthCoreConnections({
  nodes,
  edges,
}: {
  nodes: GrowthCoreNode[];
  edges: GrowthCoreEdge[];
}) {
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
      <lineBasicMaterial vertexColors transparent opacity={0.55} toneMapped={false} />
    </lineSegments>
  );
}
