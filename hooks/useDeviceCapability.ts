"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const COARSE_QUERY = "(pointer: coarse)";

function subscribe(callback: () => void) {
  const mq = window.matchMedia(COARSE_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
function getSnapshot() {
  return window.matchMedia(COARSE_QUERY).matches;
}
function getServerSnapshot() {
  return false;
}

export type DeviceCapability = {
  reducedMotion: boolean;
  coarsePointer: boolean;
  /** Conservative heuristic: coarse pointer OR a low logical core count. */
  isLowPower: boolean;
};

/**
 * Capability signal for the Cinematic Engine's adaptive quality decisions
 * (particle count, DPR, effect complexity) — wraps the existing
 * `useReducedMotion` (single source of truth for that signal across the
 * whole site) instead of re-detecting it, and adds the extra signals the
 * 3D layer needs that the 2D GSAP UI never had to care about. Same
 * useSyncExternalStore pattern as `lib/use-reduced-motion.ts`.
 */
export function useDeviceCapability(): DeviceCapability {
  const reducedMotion = useReducedMotion();
  const coarsePointer = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const cores = typeof navigator !== "undefined" ? (navigator.hardwareConcurrency ?? 8) : 8;

  return { reducedMotion, coarsePointer, isLowPower: coarsePointer || cores <= 4 };
}
