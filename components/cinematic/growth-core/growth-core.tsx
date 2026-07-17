"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildGrowthCoreNetwork } from "@/lib/growth-core-network";
import { usePointerMotion } from "@/hooks/usePointerMotion";
import { GrowthCoreNodes } from "@/components/cinematic/growth-core/nodes";
import { GrowthCoreConnections } from "@/components/cinematic/growth-core/connections";
import { GrowthCoreEnergyPulses } from "@/components/cinematic/growth-core/energy-pulses";

const MAX_TILT = THREE.MathUtils.degToRad(3); // spec's hard cap on mouse reaction
const SCROLL_Z_NUDGE = 2.2; // Module 9: how far the Growth Core drifts toward the camera on scroll

/**
 * POTENARIS's visual signature: an asymmetric interconnected node
 * structure, never a sphere/planet/galaxy. Composes the three separate
 * render systems (nodes/connections/energy) over one shared, generated-
 * once network, plus its own subtle mouse-reactive tilt (max 3°, eased —
 * "the visitor should feel connected," never exaggerated).
 *
 * Module 9: the one populated depth layer also gets an explicit scroll-
 * driven nudge toward the camera, additive to its existing mouse-tilt/
 * float — demonstrating "objects closer to the camera move more" directly,
 * rather than relying solely on the implicit camera-perspective parallax.
 *
 * Module 10: `openingProgress` threads straight through to the three child
 * renderers, which each fade their own opacity/breathing in — "the system
 * feels like it is coming online," not instantly fully active.
 */
export function GrowthCore({
  scrollProgress,
  openingProgress,
}: {
  scrollProgress?: RefObject<number>;
  openingProgress?: RefObject<number>;
}) {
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

    const scroll = scrollProgress?.current ?? 0;
    group.position.z = THREE.MathUtils.lerp(group.position.z, scroll * SCROLL_Z_NUDGE, 0.05);
  });

  return (
    <group ref={groupRef}>
      <GrowthCoreConnections nodes={network.nodes} edges={network.edges} openingProgress={openingProgress} />
      <GrowthCoreNodes nodes={network.nodes} openingProgress={openingProgress} />
      <GrowthCoreEnergyPulses nodes={network.nodes} edges={network.edges} openingProgress={openingProgress} />
    </group>
  );
}
