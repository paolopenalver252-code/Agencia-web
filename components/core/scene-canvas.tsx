"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useInView } from "react-intersection-observer";
import { PerformanceManager } from "@/components/core/performance-manager";

/**
 * The one and only place `@react-three/fiber`'s `<Canvas>` gets mounted
 * anywhere in this codebase. Section components (Hero, later others) only
 * ever render a `scenes/*` composition through this wrapper — they never
 * import `@react-three/fiber` or `three` directly.
 *
 * `frameloop` pauses entirely once the scene scrolls offscreen — the
 * Performance Manager objective from Module 1 that had nothing to render
 * yet; Module 2 is the first one with real per-frame cost worth pausing.
 */
export function SceneCanvas({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, inView } = useInView({ rootMargin: "200px 0px" });

  return (
    <div ref={ref} className={className}>
      <Canvas
        style={{ width: "100%", height: "100%" }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 50, near: 0.1, far: 100, position: [0, 0, 10] }}
        frameloop={inView ? "always" : "never"}
      >
        <Suspense fallback={null}>
          <PerformanceManager>{children}</PerformanceManager>
        </Suspense>
      </Canvas>
    </div>
  );
}
