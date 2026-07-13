"use client";

import type { RefObject } from "react";
import { SceneCanvas } from "@/components/core/scene-canvas";
import { CameraController } from "@/components/cinematic/camera-controller";
import { Lighting } from "@/components/cinematic/lighting";
import { CinematicBloom } from "@/components/cinematic/bloom";
import { HeroBackgroundController } from "@/components/background/hero-background-controller";

/**
 * The Hero's entire 3D composition. `components/sections/hero.tsx` never
 * touches Three.js/R3F directly — it only mounts this (via `next/dynamic`,
 * `ssr:false`) inside an absolutely-positioned container behind its
 * existing content. `heroRef` is the Hero `<section>` DOM node, passed
 * through so the camera's scroll-tied dolly (Module 4) can scope its
 * ScrollTrigger to the same element the 2D Hero's own GSAP animations use.
 */
export default function HeroScene({ heroRef }: { heroRef?: RefObject<HTMLElement | null> }) {
  return (
    <SceneCanvas className="absolute inset-0">
      <CameraController heroRef={heroRef} />
      <Lighting />
      <HeroBackgroundController />
      <CinematicBloom />
    </SceneCanvas>
  );
}
