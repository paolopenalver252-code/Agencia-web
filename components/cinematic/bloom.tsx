"use client";

import { EffectComposer, Bloom } from "@react-three/postprocessing";

/**
 * Subtle bloom only — "barely there," never flashing, per Module 2. Tuned
 * with a high luminance threshold and low intensity so it only catches the
 * brightest particle/light highlights, not a general glow wash.
 */
export function CinematicBloom() {
  return (
    <EffectComposer>
      <Bloom luminanceThreshold={0.85} luminanceSmoothing={0.9} intensity={0.25} mipmapBlur />
    </EffectComposer>
  );
}
