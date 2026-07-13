"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildGrowthCoreNetwork } from "@/lib/growth-core-network";
import { usePointerMotion } from "@/hooks/usePointerMotion";
import { GrowthCoreNodes } from "@/components/cinematic/growth-core/nodes";
import { GrowthCoreConnections } from "@/components/cinematic/growth-core/connections";
import { GrowthCoreEnergyPulses } from "@/components/cinematic/growth-core/energy-pulses";

const MAX_TILT = THREE.MathUtils.degToRad(3); // spec's hard cap on mouse reaction

/**
 * POTENARIS's visual signature: an asymmetric interconnected node
 * structure, never a sphere/planet/galaxy. Composes the three separate
 * render systems (nodes/connections/energy) over one shared, generated-
 * once network, plus its own subtle mouse-reactive tilt (max 3°, eased —
 * "the visitor should feel connected," never exaggerated).
 */
export function GrowthCore() {
  const groupRef = useRef<THREE.Group>(null);
  const pointer = usePointerMotion();
  const network = useMemo(() => buildGrowthCoreNetwork(), []);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.elapsedTime;

    // Slow autonomous float (its own breathing, independent of the mouse).
    const floatX = Math.sin(t * 0.06) * 0.05;
    const floatY = Math.cos(t * 0.05) * 0.04;

    // Mouse-reactive tilt, eased toward target rather than snapping.
    const targetX = floatX + pointer.current.y * MAX_TILT;
    const targetY = floatY - pointer.current.x * MAX_TILT;
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, 0.04);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, 0.04);
  });

  return (
    <group ref={groupRef}>
      <GrowthCoreConnections nodes={network.nodes} edges={network.edges} />
      <GrowthCoreNodes nodes={network.nodes} />
      <GrowthCoreEnergyPulses nodes={network.nodes} edges={network.edges} />
    </group>
  );
}
