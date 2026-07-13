"use client";

import { useRef, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const mqHover = window.matchMedia(QUERY);
  const mqReduced = window.matchMedia(REDUCED_QUERY);
  mqHover.addEventListener("change", callback);
  mqReduced.addEventListener("change", callback);
  return () => {
    mqHover.removeEventListener("change", callback);
    mqReduced.removeEventListener("change", callback);
  };
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches && !window.matchMedia(REDUCED_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * The interface acknowledges the cursor's presence — never dramatically.
 * A single soft light that trails pointer movement across the page.
 */
export function CursorGlow() {
  const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current || !enabled) return;
      gsap.set(ref.current, { x: -400, y: -400, xPercent: -50, yPercent: -50 });
      const quickX = gsap.quickTo(ref.current, "x", { duration: 0.6, ease: "power2.out" });
      const quickY = gsap.quickTo(ref.current, "y", { duration: 0.6, ease: "power2.out" });

      function handleMove(e: MouseEvent) {
        quickX(e.clientX);
        quickY(e.clientY);
      }
      window.addEventListener("mousemove", handleMove);
      return () => window.removeEventListener("mousemove", handleMove);
    },
    { dependencies: [enabled] }
  );

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-0 h-[600px] w-[600px] rounded-full mix-blend-screen"
      style={{
        background:
          "radial-gradient(circle, rgba(79,209,224,0.05) 0%, rgba(79,209,224,0) 70%)",
      }}
    />
  );
}
