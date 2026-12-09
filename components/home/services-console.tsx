"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Arrow } from "@/components/ui/arrow";
import { usePointerGlow } from "@/components/ui/pointer-glow";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ConsoleService = {
  id: string;
  n: string;
  name: string;
  claim: string;
  /** Primeros elementos de «qué incluye». */
  includes: string[];
  /** Cuántos elementos más hay en la página del servicio. */
  more: number;
  /** Ilustración del servicio, ya renderizada en el servidor. */
  visual: React.ReactNode;
};

const noop = () => () => {};

/**
 * Consola de servicios: un selector con los tres servicios y un escenario que
 * cambia con ellos. Versión clara y mínima (2026-11-25, el propietario pidió
 * que encajara más con la web): superficie blanca con borde fino, la
 * ilustración sobre un panel `mist` y texto en tinta y azul corporativo, sin
 * retículas, brillos ni numerales decorativos. Avanza sola mientras está en pantalla (la línea del
 * servicio activo marca el tiempo), se detiene con el cursor o el foco dentro
 * y deja de avanzar en cuanto el visitante elige un servicio; el botón de la
 * barra la pausa y la reanuda. Con movimiento reducido no avanza sola.
 *
 * Los tres textos y las tres ilustraciones están siempre en el HTML,
 * apilados en la misma celda: el alto no cambia al pasar de uno a otro.
 * Sin JS se muestran uno debajo de otro (globals.css, bloque «SERVICIOS»).
 */
export function ServicesConsole({ items }: { items: ConsoleService[] }) {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  usePointerGlow(root);

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const timed = mounted && auto && !reduced;
  const running = timed && inView && !hover && !focus;

  const go = (i: number, byUser: boolean) => {
    if (byUser) setAuto(false);
    if (i === active) return;
    setLeaving(active);
    setActive(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = items.length - 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? active === last
          ? 0
          : active + 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? active === 0
            ? last
            : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    go(next, true);
    tabs.current[next]?.focus();
  };

  const stateOf = (i: number) => (i === active ? "active" : i === leaving ? "leaving" : "idle");

  return (
    <div
      ref={root}
      // En escritorio llena casi el alto de la ventana: abierta ocupa la pantalla (ScrollGrow)
      className="relative isolate overflow-hidden rounded-[var(--radius-stage)] border border-line bg-surface shadow-[var(--shadow-card)] lg:grid lg:min-h-[min(calc(100svh-7rem),56rem)] lg:grid-cols-12"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      {/* Escenario: un panel claro dentro de la tarjeta, con la ilustración */}
      <div className="p-2.5 sm:p-3 lg:order-2 lg:col-span-7">
        <div className="group relative flex h-full min-h-[18rem] items-center overflow-hidden rounded-[1.25rem] bg-mist/60 px-6 py-12 sm:min-h-[22rem] sm:px-12 lg:px-14">
          <div className="svc-float svc-stack relative grid w-full items-center">
            {items.map((s, i) => (
              <div key={s.id} data-state={stateOf(i)} className="svc-visual col-start-1 row-start-1">
                {s.visual}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selector y texto del servicio */}
      <div className="flex flex-col p-6 pt-4 sm:p-9 sm:pt-6 lg:order-1 lg:col-span-5 lg:p-10 xl:p-12">
        {/* Qué servicio se ve y control del avance automático */}
        <div className="flex min-h-9 items-center justify-between gap-4">
          <p className="t-label flex items-center gap-2.5 text-muted" aria-hidden>
            <span className={cn("size-1.5 rounded-full bg-brand", running && "svc-pulse")} />
            Servicio
            <span key={active} className="svc-tick tabular-nums text-ink">
              {items[active].n}
            </span>
            <span className="tabular-nums">/ {String(items.length).padStart(2, "0")}</span>
          </p>
          {mounted && !reduced ? (
            <button
              type="button"
              onClick={() => setAuto((a) => !a)}
              aria-label={auto ? "Pausar el cambio automático de servicio" : "Reanudar el cambio automático de servicio"}
              className="flex size-9 items-center justify-center rounded-full border border-line-strong text-muted transition-colors duration-300 hover:border-brand hover:text-brand"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
                {auto ? <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" /> : <path d="M5 2.8v10.4L13 8z" />}
              </svg>
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex flex-1 flex-col lg:mt-7">
          <div role="tablist" aria-label="Servicios" className="svc-tabs flex gap-3 lg:flex-col lg:gap-0" onKeyDown={onKeyDown}>
            {items.map((s, i) => {
              const selected = i === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`svc-tab-${s.id}`}
                  aria-selected={selected}
                  aria-controls={`svc-panel-${s.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => go(i, true)}
                  className={cn(
                    "relative flex min-h-12 flex-1 items-baseline gap-4 py-3 text-left transition-colors duration-300 lg:flex-none lg:py-4",
                    selected ? "text-ink" : "text-muted hover:text-ink"
                  )}
                >
                  <span
                    className={cn(
                      "text-base font-semibold tabular-nums transition-colors duration-300 lg:text-[0.8125rem]",
                      selected ? "text-brand" : "text-current"
                    )}
                  >
                    {s.n}
                  </span>
                  <span className="t-subtitle sr-only lg:not-sr-only">{s.name}</span>
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line-strong">
                    {selected ? (
                      <span
                        key={`${active}-${timed}`}
                        className={cn("absolute inset-0 origin-left bg-brand", timed && "svc-fill")}
                        style={timed ? { animationPlayState: running ? "running" : "paused" } : undefined}
                        onAnimationEnd={() => {
                          if (timed) go((active + 1) % items.length, false);
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="svc-stack mt-7 grid flex-1 lg:mt-8">
            {items.map((s, i) => (
              <div
                key={s.id}
                role="tabpanel"
                id={`svc-panel-${s.id}`}
                aria-labelledby={`svc-tab-${s.id}`}
                data-state={stateOf(i)}
                inert={mounted && i !== active}
                className="svc-panel col-start-1 row-start-1 flex flex-col"
              >
                <h3 className="svc-in svc-name t-subtitle mb-3 lg:hidden">{s.name}</h3>
                <p
                  className="svc-in max-w-[30ch] text-[1.1875rem] font-medium leading-[1.4] tracking-[-0.018em] text-ink sm:text-[1.3125rem]"
                  style={{ "--i": 1 } as React.CSSProperties}
                >
                  {s.claim}
                </p>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {s.includes.map((item, k) => (
                    <li
                      key={item}
                      className="svc-in t-small flex gap-3 text-muted"
                      style={{ "--i": k + 2 } as React.CSSProperties}
                    >
                      <svg aria-hidden viewBox="0 0 16 16" className="mt-[0.2rem] size-4 shrink-0 text-brand" fill="none">
                        <path d="m3.5 8.3 2.8 2.7L12.5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {item}
                    </li>
                  ))}
                  {s.more > 0 ? (
                    <li
                      className="svc-in t-small pl-7 text-muted"
                      style={{ "--i": s.includes.length + 2 } as React.CSSProperties}
                    >
                      y {s.more} más
                    </li>
                  ) : null}
                </ul>
                <Link
                  href={`/servicios#${s.id}`}
                  className="svc-in group mt-auto inline-flex items-center gap-2 self-start pt-8 font-medium text-brand"
                  style={{ "--i": s.includes.length + 3 } as React.CSSProperties}
                >
                  <span className="link-underline">
                    Ver el servicio<span className="sr-only">: {s.name}</span>
                  </span>
                  <Arrow className="arrow-nudge" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
