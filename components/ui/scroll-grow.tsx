"use client";

import { useEffect, useRef } from "react";
import { clamp01, easeOutCubic, useReducedMotion, useScrollFrame, type ScrollFrame } from "@/lib/motion";

/** Parte del recorrido que dura el viaje al centro; el resto, la apertura. */
const FLIGHT = 0.5;
/** Scroll (en altos de pantalla) que dura la animación entera, fija o sin fijar. */
const SPAN = 1;
const SPAN_FREE = 0.55;
/** Scroll (en altos de pantalla) que se queda fija ya abierta. */
const REST = 0.35;
/** Estiramiento e inclinación máximos durante el viaje. */
const STRETCH = 0.22;
const TILT = 16;

type Geo = {
  /** Tamaño sin transformar. */
  W: number;
  H: number;
  /** Dónde empieza la pieza pequeña, desde el borde izquierdo de la caja. */
  left: number;
  s0: number;
  /** Distancia al borde superior de la pantalla a la que se fija; -1 si no se fija. */
  pinTop: number;
  /** Posición de la caja (borde superior respecto a la pantalla) al empezar y al acabar. */
  begin: number;
  end: number;
};

/**
 * Pieza que se abre a pantalla completa con el scroll (referencia: la tarjeta
 * del vídeo de lusion.co, por petición del propietario, 2026-11-25).
 *
 * 1. Espera pequeña, a la izquierda (alineada con `alignTo`) y teñida del
 *    azul de la línea de scroll.
 * 2. Viaje: como si una aspiradora la absorbiera desde el centro, sale
 *    despacio y acelera hacia el centro de la pantalla, estirándose y
 *    girando hacia allí; al llegar se recompone.
 * 3. Apertura: desde el centro crece hasta su tamaño real y pierde el tinte.
 *
 * En escritorio, si cabe entera, todo ocurre mientras se queda fija y
 * centrada (sticky, `data-pin`), y abierta sigue fija un rato más. Si no
 * cabe (móvil, pantallas bajas) no se fija: viaja en horizontal y crece en
 * su sitio. Solo `transform` y `opacity`. Sin JS o con movimiento reducido
 * se ve a su tamaño, sin tinte ni pausa.
 */
export function ScrollGrow({
  children,
  className,
  from = 0.45,
  fromMobile = 0.5,
  alignTo,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  /** Escala inicial en escritorio y en móvil o tableta. */
  from?: number;
  fromMobile?: number;
  /** Selector, dentro de la misma sección, del elemento con el que se alinea la pieza pequeña. */
  alignTo?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  const track = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const tint = useRef<HTMLSpanElement>(null);
  const geo = useRef<Geo | null>(null);
  const last = useRef<ScrollFrame | null>(null);
  const reduced = useReducedMotion();

  const render = (f: ScrollFrame) => {
    last.current = f;
    const g = geo.current;
    const el = inner.current;
    if (!g || !el) return;
    const { W, H, s0 } = g;
    const raw = clamp01((g.begin - f.top) / (g.begin - g.end));

    if (raw >= 0.9995) {
      el.style.transform = "";
    } else {
      const pinned = g.pinTop >= 0;
      const layoutTop = pinned ? Math.max(f.top, g.pinTop) : f.top;
      // Centro de la caja sin transformar (x desde su borde izquierdo, y en la pantalla)
      const ox = W / 2;
      const oy = layoutTop + H / 2;
      // Pequeña a la izquierda, con el borde superior en su sitio
      const x0 = g.left + (s0 * W) / 2;
      const y0 = layoutTop + (s0 * H) / 2;
      // En el centro: algo mayor; si se fija, en el centro de la pantalla
      const sC = s0 + (1 - s0) * 0.12;
      const xC = W / 2;
      const yC = pinned ? f.viewport / 2 : layoutTop + (sC * H) / 2;

      let x: number, y: number, s: number;
      let k = 0;
      if (raw < FLIGHT) {
        const t = raw / FLIGHT;
        // Aspiradora: arranca despacio y acelera hasta el centro
        const e = t * t;
        x = x0 + (xC - x0) * e;
        y = y0 + (yC - y0) * e;
        s = s0 + (sC - s0) * e;
        // Estirón hacia el centro: máximo a 2/3 del viaje, cero al llegar
        k = 6.75 * t * t * (1 - t);
      } else {
        const t = easeOutCubic((raw - FLIGHT) / (1 - FLIGHT));
        x = xC + (ox - xC) * t;
        y = yC + (oy - yC) * t;
        s = sC + (1 - sC) * t;
      }
      const dir = Math.sign(xC - x0) || 1;
      el.style.transform =
        `translate(${(x - ox).toFixed(1)}px, ${(y - oy).toFixed(1)}px) perspective(1400px) ` +
        `rotateY(${(-TILT * k * dir).toFixed(2)}deg) ` +
        `scale(${(s * (1 + STRETCH * k)).toFixed(4)}, ${(s * (1 - STRETCH * 0.35 * k)).toFixed(4)})`;
    }

    const t = tint.current;
    if (t) {
      const o = 1 - clamp01(raw / 0.6);
      t.style.opacity = o.toFixed(3);
      t.style.visibility = o > 0.001 ? "" : "hidden";
    }
  };

  // Medidas: tamaño, punto de partida y si se fija
  useEffect(() => {
    const box = track.current;
    const el = inner.current;
    if (!box || !el) return;
    const unpin = () => box.removeAttribute("data-pin");
    if (reduced) {
      geo.current = null;
      unpin();
      el.style.removeProperty("transform");
      tint.current?.style.removeProperty("opacity");
      tint.current?.style.removeProperty("visibility");
      return;
    }
    let W = 0;
    let H = 0;
    const measure = () => {
      if (!W || !H) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const desktop = vw >= 1024;
      const s0 = desktop ? from : fromMobile;
      // La caja no se transforma: medirla no depende de la animación
      const r = box.getBoundingClientRect();
      const a = alignTo ? box.closest("section")?.querySelector(alignTo) : null;
      const left = a ? clamp01((a.getBoundingClientRect().left - r.left) / W) * W : 0;
      const pinTop = desktop && H <= vh - 48 ? Math.round((vh - H) / 2) : -1;
      // Empieza cuando la pieza pequeña se ve entera
      const begin = Math.max(vh * 0.45, vh - s0 * H - 24);
      // Sin fijar, más corta: así termina antes de que la pieza se vaya por arriba
      const end = begin - vh * (pinTop >= 0 ? SPAN : SPAN_FREE);
      geo.current = { W, H, left, s0, pinTop, begin, end };
      if (pinTop >= 0) {
        box.style.setProperty("--pin-top", `${pinTop}px`);
        box.style.setProperty("--pin-hold", `${Math.round(Math.max(0, pinTop - end) + vh * REST)}px`);
        box.setAttribute("data-pin", "");
      } else unpin();
      if (last.current) render(last.current);
    };
    // ResizeObserver no fuerza la maquetación: llega con la caja ya maquetada
    const ro = new ResizeObserver(([entry]) => {
      W = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
      H = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      measure();
    });
    ro.observe(el);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      unpin();
    };
  }, [reduced, from, fromMobile, alignTo]);

  useScrollFrame(track, render, !reduced);

  return (
    <div ref={track} className={className} {...rest}>
      <div className="scroll-grow-stage">
        {/* El cálculo de `render` da por hecho este origen: va en línea, no en CSS */}
        <div ref={inner} className="scroll-grow" style={{ transformOrigin: "50% 50%" }}>
          {children}
          {/* Tinte azul de la línea: la pieza espera «hecha de línea» y recupera su color al abrirse */}
          <span ref={tint} aria-hidden className="scroll-grow-tint" />
        </div>
      </div>
      <div aria-hidden className="scroll-grow-hold" />
    </div>
  );
}
