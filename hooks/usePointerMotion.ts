"use client";

import { useEffect, useRef } from "react";

export type PointerMotionRef = React.RefObject<{ x: number; y: number }>;

/**
 * Normalized (-0.5..0.5) pointer position for the Cinematic Engine's camera
 * and Growth Core mouse-reactivity — read as a ref (not React state) so
 * high-frequency mousemove updates never trigger a re-render; R3F's
 * `useFrame` loop reads `.current` directly instead.
 *
 * Deliberately separate from `hero-system.tsx`'s existing 2D cursor-parallax
 * mousemove listener — that component is already GSAP-migrated and verified;
 * this hook is net-new plumbing for the 3D layer, not a shared retrofit.
 */
export function usePointerMotion(target?: React.RefObject<HTMLElement | null>): PointerMotionRef {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = target?.current ?? window;

    function handleMove(e: PointerEvent | MouseEvent) {
      const rect = target?.current?.getBoundingClientRect();
      if (rect) {
        pointer.current.x = (e.clientX - rect.left) / rect.width - 0.5;
        pointer.current.y = (e.clientY - rect.top) / rect.height - 0.5;
      } else {
        pointer.current.x = e.clientX / window.innerWidth - 0.5;
        pointer.current.y = e.clientY / window.innerHeight - 0.5;
      }
    }

    el.addEventListener("pointermove", handleMove as EventListener);
    return () => el.removeEventListener("pointermove", handleMove as EventListener);
  }, [target]);

  return pointer;
}
