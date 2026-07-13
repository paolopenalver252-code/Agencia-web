"use client";

import { useSyncExternalStore } from "react";

/**
 * Single source of truth for prefers-reduced-motion across the app.
 * Server (and the hydration pass) always sees `false`; useSyncExternalStore's
 * dual-snapshot contract corrects it synchronously right after, before paint,
 * avoiding a hydration mismatch.
 */
function subscribe(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
function getSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getServerSnapshot() {
  return false;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
