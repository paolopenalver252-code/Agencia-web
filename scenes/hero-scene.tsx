"use client";

import type { RefObject } from "react";
import { SceneCanvas } from "@/components/core/scene-canvas";
import { CameraController } from "@/components/cinematic/camera-controller";
import { Lighting } from "@/components/cinematic/lighting";
import { CinematicBloom } from "@/components/cinematic/bloom";
import { HeroBackgroundController } from "@/components/background/hero-background-controller";
import { useHeroScrollProgress } from "@/hooks/useHeroScrollProgress";
import { useHeroOpeningProgress } from "@/hooks/useHeroOpeningProgress";

/**
 * The Hero's entire 3D composition. `components/sections/hero.tsx` never
 * touches Three.js/R3F directly — it only mounts this (via `next/dynamic`,
 * `ssr:false`) inside an absolutely-positioned container behind its
 * existing content. `heroRef` is the Hero `<section>` DOM node, passed
 * through so the camera's scroll-tied dolly (Module 4) can scope its
 * ScrollTrigger to the same element the 2D Hero's own GSAP animations use.
 *
 * Cinematic Engine, Module 9: `useHeroScrollProgress` is called once here
 * (outside the Canvas — it's plain DOM/ScrollTrigger, no R3F context
 * needed) and its refs are threaded down to every layer that reacts to
 * scroll, instead of each one rolling its own ScrollTrigger on the same
 * element/range.
 *
 * Cinematic Engine, Module 10: `useHeroOpeningProgress` is the same
 * threading shape, but time-based from mount — every layer fades/ramps in
 * together instead of snapping to fully active on frame 1.
 */
export default function HeroScene({ heroRef }: { heroRef?: RefObject<HTMLElement | null> }) {
  const { progress: scrollProgress, velocity: scrollVelocity } = useHeroScrollProgress(heroRef);
  const openingProgress = useHeroOpeningProgress();

  return (
    <SceneCanvas className="absolute inset-0">
      <CameraController scrollProgress={scrollProgress} openingProgress={openingProgress} />
      <Lighting scrollProgress={scrollProgress} openingProgress={openingProgress} />
      <HeroBackgroundController
        scrollProgress={scrollProgress}
        scrollVelocity={scrollVelocity}
        openingProgress={openingProgress}
      />
      <CinematicBloom />
    </SceneCanvas>
  );
}
