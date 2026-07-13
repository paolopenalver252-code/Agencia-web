"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GrowthCoreNode } from "@/lib/growth-core-network";

const CENTER_COLOR = new THREE.Color("#c8f5f8"); // brightest, always-lit core
const EDGE_COLOR = new THREE.Color("#4fd1e0");

/**
 * All nodes render as one `InstancedMesh` (a single draw call regardless
 * of node count). Each node breathes independently (its own scale/phase,
 * "nothing synchronized") and nodes closer to the structure's center stay
 * brighter, per the spec.
 */
export function GrowthCoreNodes({ nodes }: { nodes: GrowthCoreNode[] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    nodes.forEach((node, i) => {
      const color = CENTER_COLOR.clone().lerp(EDGE_COLOR, node.distanceFromCenter);
      mesh.setColorAt(i, color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [nodes]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    nodes.forEach((node, i) => {
      const breathe = 1 + Math.sin(t * node.breatheSpeed + node.phase) * 0.18;
      const baseScale = 0.05 + (1 - node.distanceFromCenter) * 0.045;
      dummy.position.set(...node.position);
      dummy.scale.setScalar(baseScale * breathe);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodes.length]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
