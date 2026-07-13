"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CalendarCheck, TrendingUp, MapPin } from "lucide-react";
import { LiveDot } from "@/components/ui/live-dot";
import { EASE_SIGNATURE, SPRING_HEAVY, SPRING_MEDIUM, SPRING_LIGHT, signalPulse } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const weeklyBars = [38, 52, 44, 61, 58, 74, 68];

/**
 * A cluster of independent modules, not one dashboard screenshot — the
 * closest thing to glancing at the actual product running behind the
 * headline. Hero-only; not reused elsewhere, so free to stay this specific.
 *
 * Depth model: the reservations module is nearest (sharpest, largest,
 * heaviest scroll parallax and cursor response, most perspective tilt). The
 * visibility module sits a step back (slightly smaller, softer shadow,
 * lighter parallax, a touch of depth-of-field blur). The notification is a
 * near, fast, transient signal — small and quick.
 *
 * Each module splits its scroll-driven offset and its cursor-driven offset
 * onto two nested nodes (outer = scroll `y`/tilt, inner = cursor `x`/`y`) —
 * GSAP, unlike Framer, has only one `y` transform slot per element, so two
 * independently-sourced vertical offsets on the same node would fight for
 * it. Each panel's continuous idle float lives on a third, innermost
 * element for the same reason CSS `animation` and inline `style` transforms
 * can't safely share one node.
 */
export function HeroSystem() {
  const sceneRef = useRef<HTMLDivElement>(null);

  const reservationsRef = useRef<HTMLDivElement>(null);
  const reservationsCursorRef = useRef<HTMLDivElement>(null);
  const visibilityRef = useRef<HTMLDivElement>(null);
  const visibilityCursorRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifCursorRef = useRef<HTMLDivElement>(null);

  const barsRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const circle1Ref = useRef<SVGCircleElement>(null);
  const circle2Ref = useRef<SVGCircleElement>(null);

  const reducedMotion = useReducedMotion();

  // Scroll-driven depth layers (y) — these DO collapse under reduced motion,
  // mirroring every other useLayer-based parallax in this codebase.
  useGSAP(
    () => {
      if (!sceneRef.current || reducedMotion) return;
      const targets: [HTMLDivElement | null, number][] = [
        [reservationsRef.current, 26],
        [visibilityRef.current, 14],
        [notifRef.current, 10],
      ];
      const tweens = targets.map(([el, distance]) => {
        if (!el) return null;
        const spring = distance === 26 ? SPRING_HEAVY : distance === 14 ? SPRING_MEDIUM : SPRING_LIGHT;
        return gsap.fromTo(
          el,
          { y: distance },
          {
            y: -distance,
            ease: "none",
            scrollTrigger: {
              trigger: sceneRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: spring.scrub,
            },
          }
        );
      });
      return () => tweens.forEach((t) => { t?.scrollTrigger?.kill(); t?.kill(); });
    },
    { dependencies: [reducedMotion], scope: sceneRef }
  );

  // Scroll-driven camera tilt (rotateX) + far-module depth blur — coded in
  // the original via raw scroll transforms rather than the shared parallax
  // helper, so (matching that exactly) these do NOT collapse under reduced
  // motion, unlike the `y` layers above.
  useGSAP(
    () => {
      if (!sceneRef.current) return;
      const tweens = [
        reservationsRef.current &&
          gsap.fromTo(
            reservationsRef.current,
            { rotationX: 0, transformPerspective: 800 },
            {
              rotationX: -5,
              ease: "none",
              scrollTrigger: { trigger: sceneRef.current, start: "top bottom", end: "bottom top", scrub: SPRING_HEAVY.scrub },
            }
          ),
        visibilityRef.current &&
          gsap.fromTo(
            visibilityRef.current,
            { rotationX: 0, filter: "blur(0px)", transformPerspective: 800 },
            {
              rotationX: -2.5,
              filter: "blur(0.6px)",
              ease: "none",
              scrollTrigger: { trigger: sceneRef.current, start: "top bottom", end: "bottom top", scrub: SPRING_MEDIUM.scrub },
            }
          ),
      ];
      return () => tweens.forEach((t) => { if (t) { t.scrollTrigger?.kill(); t.kill(); } });
    },
    { scope: sceneRef }
  );

  // Cursor presence — one shared pointer reading, weighted differently per
  // module via gsap.quickTo (the purpose-built high-frequency-update
  // primitive, cheaper than repeated gsap.to calls per mousemove tick).
  useGSAP(
    () => {
      const near =
        reservationsCursorRef.current && {
          x: gsap.quickTo(reservationsCursorRef.current, "x", { duration: SPRING_HEAVY.duration, ease: SPRING_HEAVY.ease }),
          y: gsap.quickTo(reservationsCursorRef.current, "y", { duration: SPRING_HEAVY.duration, ease: SPRING_HEAVY.ease }),
        };
      const far =
        visibilityCursorRef.current && {
          x: gsap.quickTo(visibilityCursorRef.current, "x", { duration: SPRING_MEDIUM.duration, ease: SPRING_MEDIUM.ease }),
          y: gsap.quickTo(visibilityCursorRef.current, "y", { duration: SPRING_MEDIUM.duration, ease: SPRING_MEDIUM.ease }),
        };
      const closest =
        notifCursorRef.current && {
          x: gsap.quickTo(notifCursorRef.current, "x", { duration: SPRING_LIGHT.duration, ease: SPRING_LIGHT.ease }),
          y: gsap.quickTo(notifCursorRef.current, "y", { duration: SPRING_LIGHT.duration, ease: SPRING_LIGHT.ease }),
        };

      function handleMove(e: MouseEvent) {
        const rect = sceneRef.current?.getBoundingClientRect();
        if (!rect) return;
        const mx = (e.clientX - rect.left) / rect.width - 0.5;
        const my = (e.clientY - rect.top) / rect.height - 0.5;
        near?.x(gsap.utils.mapRange(-0.5, 0.5, -6, 6, mx));
        near?.y(gsap.utils.mapRange(-0.5, 0.5, -4, 4, my));
        far?.x(gsap.utils.mapRange(-0.5, 0.5, -3, 3, mx));
        far?.y(gsap.utils.mapRange(-0.5, 0.5, -2, 2, my));
        closest?.x(gsap.utils.mapRange(-0.5, 0.5, -8, 8, mx));
        closest?.y(gsap.utils.mapRange(-0.5, 0.5, -5, 5, my));
      }
      function handleLeave() {
        near?.x(0); near?.y(0);
        far?.x(0); far?.y(0);
        closest?.x(0); closest?.y(0);
      }

      const scene = sceneRef.current;
      scene?.addEventListener("mousemove", handleMove);
      scene?.addEventListener("mouseleave", handleLeave);
      return () => {
        scene?.removeEventListener("mousemove", handleMove);
        scene?.removeEventListener("mouseleave", handleLeave);
      };
    },
    { scope: sceneRef }
  );

  // One-shot mount reveals + the bar chart / progress bar / signal pulses.
  useGSAP(
    () => {
      if (reducedMotion) {
        if (reservationsRef.current) gsap.set(reservationsRef.current, { autoAlpha: 1, filter: "blur(0px)" });
        if (visibilityRef.current) gsap.set(visibilityRef.current, { opacity: 0.94 });
        if (notifRef.current) gsap.set(notifRef.current, { autoAlpha: 1, scale: 1 });
        if (barsRef.current) {
          gsap.set(barsRef.current.querySelectorAll("[data-bar]"), {
            height: (i) => `${weeklyBars[i]}%`,
          });
        }
        if (progressBarRef.current) gsap.set(progressBarRef.current, { width: "92%" });
      } else {
        if (reservationsRef.current) {
          gsap.fromTo(
            reservationsRef.current,
            { autoAlpha: 0, filter: "blur(10px)" },
            { autoAlpha: 1, filter: "blur(0px)", duration: 1.1, delay: 1.0, ease: EASE_SIGNATURE }
          );
        }
        if (visibilityRef.current) {
          gsap.fromTo(
            visibilityRef.current,
            { opacity: 0 },
            { opacity: 0.94, duration: 1.1, delay: 1.5, ease: EASE_SIGNATURE }
          );
        }
        if (notifRef.current) {
          gsap.fromTo(
            notifRef.current,
            { autoAlpha: 0, scale: 0.94 },
            { autoAlpha: 1, scale: 1, duration: 1, delay: 0.7, ease: EASE_SIGNATURE }
          );
        }
        if (barsRef.current) {
          gsap.fromTo(
            barsRef.current.querySelectorAll("[data-bar]"),
            { height: 0 },
            { height: (i) => `${weeklyBars[i]}%`, duration: 0.8, delay: 1.4, stagger: 0.05, ease: EASE_SIGNATURE }
          );
        }
        if (progressBarRef.current) {
          gsap.fromTo(
            progressBarRef.current,
            { width: 0 },
            { width: "92%", duration: 1.2, delay: 1.9, ease: EASE_SIGNATURE }
          );
        }
      }

      // Infinite signal pulses along the network lines — the same traveling-
      // dot factory used by PulseConnector, just targeting SVG attributes.
      if (circle1Ref.current) {
        signalPulse(circle1Ref.current, {
          duration: 2.2,
          repeatDelay: 1.6,
          from: { cx: 96, cy: 150 },
          to: { cx: 150, cy: 204 },
          isAttr: true,
        });
      }
      if (circle2Ref.current) {
        signalPulse(circle2Ref.current, {
          duration: 1.8,
          repeatDelay: 2.1,
          delay: 0.6,
          from: { cx: 210, cy: 40 },
          to: { cx: 150, cy: 90 },
          isAttr: true,
        });
      }
    },
    { dependencies: [reducedMotion] }
  );

  return (
    <div
      ref={sceneRef}
      className="relative h-[340px] w-[300px] xl:h-[380px] xl:w-[340px]"
      style={{ perspective: 1000 }}
    >
      {/* the network — thin lines connecting every module, signal moving along them */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible opacity-70"
      >
        <line x1="96" y1="150" x2="150" y2="204" stroke="var(--color-border-strong)" strokeWidth="1" />
        <line x1="210" y1="40" x2="150" y2="90" stroke="var(--color-border-strong)" strokeWidth="1" />
        <circle ref={circle1Ref} r="2.5" cx={96} cy={150} fill="var(--color-accent-400)" opacity={0} />
        <circle ref={circle2Ref} r="2" cx={210} cy={40} fill="var(--color-accent-300)" opacity={0} />
      </svg>

      {/* module 01 — reservations, nearest, the anchor of the cluster */}
      <div ref={reservationsRef} className="absolute left-0 top-10 z-30 w-[220px]">
        <div ref={reservationsCursorRef}>
          <div className="animate-float-a">
            <div className="glass-panel bg-noise rounded-[22px] p-4 shadow-[var(--shadow-elevated)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-faint">
                    Sistema de reservas
                  </p>
                  <p className="mt-1 font-display text-[15px] text-fg">Clínica Vitalis</p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-accent-400">
                  <LiveDot />
                  En vivo
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between rounded-2xl border border-border bg-surface-900/60 p-3">
                <div>
                  <p className="text-[20px] font-medium leading-none text-fg">128</p>
                  <p className="mt-1.5 text-[10.5px] text-fg-muted">reservas / semana</p>
                  <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] text-accent-400">
                    <TrendingUp className="size-2.5" /> +24%
                  </p>
                </div>
                <div ref={barsRef} className="flex h-[42px] items-end gap-1">
                  {weeklyBars.map((_, i) => (
                    <span
                      key={i}
                      data-bar
                      className={`w-[5px] rounded-full ${
                        i === weeklyBars.length - 1 ? "bg-accent-400" : "bg-surface-600"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* module 02 — local visibility, a step further back */}
      <div ref={visibilityRef} className="absolute left-[100px] top-[204px] z-20 w-[210px]">
        <div ref={visibilityCursorRef}>
          <div className="animate-float-b [animation-delay:-4s]">
            <div className="glass-panel rounded-[20px] p-3.5 shadow-[var(--shadow-ambient)]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-500/15 text-accent-400">
                  <MapPin className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] text-fg-muted">Visibilidad local</p>
                    <p className="font-mono text-[10.5px] text-fg">92/100</p>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-700">
                    <div
                      ref={progressBarRef}
                      className="h-full rounded-full bg-gradient-to-r from-accent-600 to-accent-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* module 03 — automation event, nearest and quickest to appear */}
      <div ref={notifRef} className="absolute right-0 top-0 z-40 w-[216px]">
        <div ref={notifCursorRef}>
          <div className="animate-float-c [animation-delay:-2.5s]">
            <div className="glass-panel flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-[var(--shadow-elevated)]">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-500/15 text-accent-400">
                <CalendarCheck className="size-3.5" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-medium text-fg">Nueva reserva confirmada</p>
                <p className="font-mono text-[9.5px] text-fg-faint">Automatizada · hace 2 min</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
