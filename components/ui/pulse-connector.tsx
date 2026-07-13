"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { signalPulse } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * A signal traveling along a line — the visual proof that information moves
 * through the system instead of sitting still. Horizontal by default.
 */
export function PulseConnector({
  orientation = "horizontal",
  length = 40,
  delay = 0,
  className,
}: {
  orientation?: "horizontal" | "vertical";
  length?: number;
  delay?: number;
  className?: string;
}) {
  const horizontal = orientation === "horizontal";
  const dotRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!dotRef.current || reducedMotion) return;
      const axis = horizontal ? "left" : "top";
      const tl = signalPulse(dotRef.current, {
        duration: 1.8,
        repeatDelay: 1.4,
        delay,
        from: { [axis]: "0%" },
        to: { [axis]: "100%" },
      });
      return () => { tl.kill(); };
    },
    { dependencies: [reducedMotion, horizontal, delay] }
  );

  return (
    <span
      aria-hidden
      className={cn(
        "relative block bg-border",
        horizontal ? "h-px" : "w-px",
        className
      )}
      style={horizontal ? { width: length } : { height: length }}
    >
      <span
        ref={dotRef}
        className={cn(
          "absolute rounded-full bg-accent-400 shadow-[0_0_6px_rgba(79,209,224,0.8)]",
          horizontal ? "top-1/2 size-1 -translate-y-1/2" : "left-1/2 size-1 -translate-x-1/2"
        )}
      />
    </span>
  );
}
