/**
 * Minimal pub/sub bridging the 3D energy-pulse system (running inside R3F's
 * useFrame, outside React) to 2D DOM/GSAP reactions (the CTA glow) and to
 * sibling 3D systems (the particle field's burst reaction) — no
 * Zustand/context, consistent with how every other cinematic module
 * composes via plain hooks/refs instead of a shared store.
 */
export type EnergyEvent = "cta-arrival" | "burst";

type Listener = () => void;

const listeners: Record<EnergyEvent, Set<Listener>> = {
  "cta-arrival": new Set(),
  burst: new Set(),
};

export const energyBus = {
  emit(type: EnergyEvent) {
    listeners[type].forEach((cb) => cb());
  },
  on(type: EnergyEvent, cb: Listener) {
    listeners[type].add(cb);
    return () => {
      listeners[type].delete(cb);
    };
  },
};
