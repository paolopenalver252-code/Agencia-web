"use client";

import { createContext, useContext, useState } from "react";
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from "@react-three/drei";

const PerformanceContext = createContext(false);

/** Read inside a `SceneCanvas` tree to know whether the renderer has
 * dropped quality tier — later modules (Particle Controller, Growth Core)
 * use this to cut particle count / effect complexity, not Module 1 itself. */
export function usePerformanceDegraded() {
  return useContext(PerformanceContext);
}

/**
 * Dynamic DPR + adaptive event throttling, wired to drei's own
 * `PerformanceMonitor` (frame-timing based, not a fixed device heuristic).
 * Must live inside the R3F tree — mounted by `SceneCanvas`, never directly
 * by page-level components.
 */
export function PerformanceManager({ children }: { children: React.ReactNode }) {
  const [degraded, setDegraded] = useState(false);

  return (
    <PerformanceContext.Provider value={degraded}>
      <PerformanceMonitor onDecline={() => setDegraded(true)} onIncline={() => setDegraded(false)} />
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      {children}
    </PerformanceContext.Provider>
  );
}
