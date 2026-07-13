"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/**
 * A material surface that softly acknowledges the cursor —
 * an ambient highlight, never a spotlight. Reactive Motion, Level 3.
 *
 * The gradient position is driven by --mx/--my CSS custom properties
 * (set directly, unsprung, matching the original's instant motion-value
 * set) rather than a JS-recomputed template string — same rendered
 * pixels, without a React re-render on every mousemove.
 */
export function SpotlightCard({
  children,
  className,
  tilt = false,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const quickRX = useRef<gsap.QuickToFunc | null>(null);
  const quickRY = useRef<gsap.QuickToFunc | null>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.set(ref.current, { "--mx": "50%", "--my": "50%", transformPerspective: 1000 });
      if (tilt) {
        quickRX.current = gsap.quickTo(ref.current, "rotationX", { duration: 0.3, ease: "power2.out" });
        quickRY.current = gsap.quickTo(ref.current, "rotationY", { duration: 0.3, ease: "power2.out" });
      }
    },
    { scope: ref, dependencies: [tilt] }
  );

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !ref.current) return;
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    gsap.set(ref.current, { "--mx": `${px}%`, "--my": `${py}%` });
    if (tilt) {
      quickRY.current?.(((px - 50) / 50) * 4);
      quickRX.current?.(((50 - py) / 50) * 4);
    }
  }

  function handleLeave() {
    if (tilt) {
      quickRX.current?.(0);
      quickRY.current?.(0);
    }
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "group/spotlight glass-panel relative overflow-hidden rounded-3xl",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spotlight:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx) var(--my), rgba(126,227,232,0.14), transparent 70%)",
        }}
      />
      {children}
    </div>
  );
}
