"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import dynamic from "next/dynamic";
import { Arrow } from "@/components/ui/arrow";
import { Button } from "@/components/ui/button";
import { DEMOS, type Demo } from "@/lib/content/demos";
import { cn } from "@/lib/utils";

// El carrusel y sus imágenes solo se cargan al acercarse a la sección.
const CircularCarousel = dynamic(() => import("@/components/ui/circular-carousel"), { ssr: false });

const ITEMS = DEMOS.map((d) => ({ src: d.image, alt: d.alt, title: d.name }));

/**
 * Medidas del anillo según el ancho disponible. En escritorio cabe entero; en
 * móvil la tarjeta frontal manda y los lados asoman por los bordes (`overscan`):
 * encajar el anillo completo dejaría las capturas demasiado pequeñas.
 */
function ringFor(width: number) {
  if (width >= 1024) {
    const cardWidth = Math.round(Math.min(640, Math.max(380, width * 0.35)));
    return { cardWidth, gap: 25, overscan: width < 1280 ? 1.25 : 1.1, perspective: Math.round(cardWidth * 3.4) };
  }
  const cardWidth = Math.round(Math.min(440, Math.max(236, width * 0.74)));
  return { cardWidth, gap: -30, overscan: 2.4, perspective: Math.round(cardWidth * 3.4) };
}

/** Ficha de una demo: qué es, para qué se hizo y qué incluye. */
function DemoDetails({ demo, index, onClose }: { demo: Demo; index: number; onClose: () => void }) {
  return (
    <article key={demo.slug} className="rise-in grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-6">
        <p className="text-[0.9375rem] font-medium tabular-nums text-white/55">
          {String(index + 1).padStart(2, "0")} <span className="text-white/45">/ {String(DEMOS.length).padStart(2, "0")}</span>
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="tag border border-white/15 bg-white/5 text-white/80">
            <span aria-hidden className="size-1.5 rounded-full bg-white/60" />
            {demo.kind}
          </span>
          <span className="tag bg-white/10 text-white">{demo.sector}</span>
        </div>
        <h3 className="t-subtitle-lg mt-6 text-white">{demo.name}</h3>
        <p className="t-lead mt-4 text-white/70">{demo.summary}</p>
      </div>

      <div className="lg:col-span-6">
        <dl className="flex flex-col gap-5 border-t border-white/12 pt-6">
          <div>
            <dt className="t-label text-white/50">Objetivo</dt>
            <dd className="mt-2 text-white/80">{demo.objective}</dd>
          </div>
          <div>
            <dt className="t-label text-white/50">Alcance</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {demo.deliverables.map((d) => (
                  <li key={d} className="tag border border-white/12 text-white/80">
                    {d}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          {demo.url ? (
            <a href={demo.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 font-medium text-white">
              <span className="link-underline">
                Ver la web<span className="sr-only">: {demo.name} (se abre en una pestaña nueva)</span>
              </span>
              <Arrow direction="up-right" className="arrow-nudge" />
            </a>
          ) : (
            <p className="font-medium text-white/60">Aún no está publicada</p>
          )}
          <button type="button" onClick={onClose} className="inline-flex min-h-8 items-center font-medium text-white/60 transition-colors duration-300 hover:text-white">
            Cerrar
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * Trabajos: anillo 3D con los hero de las demos. Pulsar una tarjeta la
 * trae al frente y abre su ficha debajo; mientras está abierta el anillo no gira.
 * La lista de enlaces va siempre en el HTML: sin JS lleva directamente a cada web
 * publicada.
 */
export function DemosCarousel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const selectedRef = useRef<number | null>(null);
  // Mientras el anillo viaja hacia la demo elegida pasa por otras: no cuentan.
  const travelRef = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ index: number } | null>(null);
  const [width, setWidth] = useState(0);
  const isOpen = selected !== null;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let resize: ResizeObserver | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        setWidth(stage.clientWidth);
        resize = new ResizeObserver(() => setWidth(stage.clientWidth));
        resize.observe(stage);
      },
      { rootMargin: "60% 0px" }
    );
    near.observe(stage);
    return () => {
      near.disconnect();
      resize?.disconnect();
    };
  }, []);

  // Al abrir la ficha, que se vea: en móvil queda por debajo del pliegue.
  useEffect(() => {
    if (isOpen) panelRef.current?.scrollIntoView({ block: "nearest" });
  }, [isOpen]);

  const select = useCallback((index: number | null) => {
    // Abrir la ficha de una demo cuenta como ver el proyecto (no al cerrarla ni al repetir)
    if (index !== null && index !== selectedRef.current) {
      track("project_viewed", { project: DEMOS[index].slug, kind: "demo", source: "home_carousel" });
    }
    selectedRef.current = index;
    travelRef.current = index === activeRef.current ? null : index;
    setSelected(index);
  }, []);

  const onChange = useCallback((index: number) => {
    activeRef.current = index;
    setActive(index);
    if (travelRef.current !== null) {
      if (travelRef.current === index) travelRef.current = null;
      return;
    }
    // Arrastrar o usar las flechas con la ficha abierta cambia la ficha.
    if (selectedRef.current !== null) {
      selectedRef.current = index;
      setSelected(index);
    }
  }, []);

  const onItemClick = useCallback((_: unknown, index: number) => select(index), [select]);

  const demo = DEMOS[active];

  return (
    <div>
      <div
        ref={stageRef}
        onPointerDownCapture={() => {
          travelRef.current = null;
        }}
        className="relative h-[clamp(23rem,100vw,32rem)] overflow-hidden lg:h-[clamp(34rem,44vw,50rem)]"
      >
        {width > 0 ? (
          <CircularCarousel
            items={ITEMS}
            preset="orbit"
            intro="rise"
            autoplay={isOpen ? "off" : "drift"}
            speed={8}
            direction="left"
            aspectRatio={1.6}
            tilt={-13}
            cornerRadius={16}
            depthFade={0.4}
            fadeColor="#0b1622"
            parallax={0.2}
            label="Trabajos de Potenaris. Usa las flechas para girar e Intro para ver la ficha."
            focusRequest={focusRequest}
            onChange={onChange}
            onItemClick={onItemClick}
            {...ringFor(width)}
          />
        ) : null}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={DEMOS[0].image}
            alt={DEMOS[0].alt}
            className="absolute left-1/2 top-1/2 w-[min(90%,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl"
          />
        </noscript>
      </div>

      <div className="shell mt-6 lg:mt-2">
        <div ref={panelRef} aria-live="polite" className="scroll-mb-6 border-t border-white/12 pt-6 md:pt-8">
          {isOpen ? (
            <DemoDetails demo={DEMOS[selected]} index={selected} onClose={() => select(null)} />
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div key={demo.slug} className="fade-in" aria-hidden>
                <p className="t-subtitle-lg text-white">{demo.name}</p>
                <p className="mt-1.5 text-white/65">{demo.sector}</p>
              </div>
              <Button variant="inverse-outline" arrow className="self-start sm:self-auto" onClick={() => select(activeRef.current)}>
                Ver el proyecto<span className="sr-only">: {demo.name}</span>
              </Button>
            </div>
          )}
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          {DEMOS.map((d, i) => {
            const open = () => {
              select(i);
              setFocusRequest({ index: i });
            };
            const className = cn(
              "t-small inline-flex min-h-8 items-center gap-2 transition-colors duration-300 hover:text-white",
              (isOpen ? selected : active) === i ? "text-white" : "text-white/60"
            );
            const label = (
              <>
                <span className="tabular-nums text-white/60">{String(i + 1).padStart(2, "0")}</span>
                {d.name}
              </>
            );
            return (
              <li key={d.slug}>
                {d.url ? (
                  // Sin JS, o con Ctrl/Cmd, el enlace lleva a la web; si no, abre la ficha.
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-current={selected === i ? "true" : undefined}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      open();
                    }}
                    className={className}
                  >
                    {label}
                  </a>
                ) : (
                  // Sin web publicada: solo abre la ficha
                  <button type="button" aria-current={selected === i ? "true" : undefined} onClick={open} className={className}>
                    {label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
