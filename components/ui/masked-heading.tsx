"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import type { gsap as GsapApi } from "gsap";
import { afterIntro } from "@/lib/intro";

type Tween = ReturnType<typeof GsapApi.to> | ReturnType<typeof GsapApi.timeline>;

/**
 * Titular con las letras rellenas de una imagen que se mueve dentro de ellas.
 *
 * Adaptado de MaskedHeading, de React Bits (https://reactbits.dev), de David
 * Haz. Licencia en `react-bits.LICENSE.md`: se puede usar en una web, pero el
 * componente en sí no se puede vender ni redistribuir.
 *
 * Cambios respecto al original, para usarlo como H1 del hero:
 * - Respeta la tipografía del sitio: no fija tamaño, peso, interlineado ni
 *   espaciado salvo que se pidan, y copia la transformación de mayúsculas.
 * - Saltos de línea propios (`\n` en `text`) y clases por línea.
 * - El texto llega visible en el HTML. Solo con JS (clase `mh-js`, puesta antes
 *   de pintar) se oculta hasta que la máscara está lista; si algo falla, a los
 *   6 s vuelve a verse.
 * - GSAP se carga en diferido, al empezar la entrada.
 * - Si la intro de la portada está en pantalla, espera a que se abra y luego
 *   `introDelay` (afterIntro, lib/intro.ts).
 * - Sus estilos (masked-heading.css) se importan desde app/globals.css, no desde
 *   aquí, para que vayan en la hoja principal.
 * - Sin vídeo, contorno, entradas que no usamos ni disparo al pasar el ratón.
 */

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const SPOT_MASK = `radial-gradient(circle var(--mh-spot-r, 160px) at var(--mh-spot-x, 50%) var(--mh-spot-y, 50%), ${Array.from(
  { length: 9 },
  (_, i) => {
    const t = i / 8;
    const u = clamp((t - 0.1) / 0.9, 0, 1);
    return `rgba(0, 0, 0, ${(u * u * u * (u * (u * 6 - 15) + 10)).toFixed(3)}) ${(t * 100).toFixed(1)}%`;
  }
).join(", ")})`;

type Reveal = "scale" | "blur" | "none";

let gsapLoader: Promise<typeof GsapApi> | null = null;
const loadGsap = () => (gsapLoader ??= import("gsap").then((m) => m.gsap));

export interface MaskedHeadingProps {
  /** Texto del titular; `\n` separa líneas. */
  text: string;
  id?: string;
  src: string;
  /** Clases por línea, para el texto de respaldo (p. ej. el acento). */
  lineClassNames?: (string | undefined)[];
  fillScale?: number;
  parallax?: number;
  drift?: number;
  hoverZoom?: number;
  brightness?: number;
  saturation?: number;
  spotlight?: boolean;
  spotlightRadius?: number;
  reveal?: Reveal;
  duration?: number;
  stagger?: number;
  /** Segundos que espera la entrada tras abrirse la intro de la portada, si la hay. */
  introDelay?: number;
  className?: string;
  style?: CSSProperties;
}

interface Settings {
  fillScale: number;
  parallax: number;
  drift: number;
  hoverZoom: number;
  brightness: number;
  saturation: number;
  spotlight: boolean;
}

interface GlyphBox {
  x: number;
  y: number;
  w: number;
  cx: number;
  cy: number;
  lc: number;
}

interface GlyphState {
  x: number;
  y: number;
  s: number;
}

export default function MaskedHeading({
  text,
  id,
  src,
  lineClassNames = [],
  fillScale = 1.25,
  parallax = 26,
  drift = 18,
  hoverZoom = 0,
  brightness = 1,
  saturation = 1,
  spotlight = false,
  spotlightRadius = 160,
  reveal = "scale",
  duration = 1.1,
  stagger = 0.09,
  introDelay = 0,
  className = "",
  style,
}: MaskedHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const revealRef = useRef<HTMLSpanElement | null>(null);
  const clipRef = useRef<HTMLSpanElement | null>(null);
  const mediaRef = useRef<HTMLSpanElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const baseRefs = useRef<(HTMLElement | null)[]>([]);
  const glyphRefs = useRef<(SVGTextElement | null)[]>([]);
  const boxesRef = useRef<GlyphBox[]>([]);
  const statesRef = useRef<GlyphState[]>([]);
  const tweenRef = useRef<Tween | null>(null);
  const offsetRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, zoom: 0, px: 0, py: 0, sx: 0, sy: 0, lit: false });
  const paintRef = useRef({ transform: "", filter: "", spot: "" });
  const wakeRef = useRef<() => void>(() => {});

  const clipId = `mh-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const lines = useMemo(() => text.split("\n").map((line) => line.split(/\s+/).filter(Boolean)), [text]);
  const words = useMemo(() => lines.flatMap((line, l) => line.map((word) => ({ word, l }))), [lines]);
  const glyphs = useMemo(() => words.flatMap(({ word }, w) => Array.from(word).map((char) => ({ char, w }))), [words]);

  const settingsRef = useRef<Settings>({ fillScale, parallax, drift, hoverZoom, brightness, saturation, spotlight });
  useEffect(() => {
    settingsRef.current = { fillScale, parallax, drift, hoverZoom, brightness, saturation, spotlight };
    wakeRef.current();
  });

  const place = useCallback(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    if (!root || !media) return;
    const s = settingsRef.current;
    const off = offsetRef.current;
    const scale = s.fillScale * (1 + Math.max(0, off.zoom));
    const maxX = Math.max(0, ((scale - 1) / 2) * root.clientWidth);
    const maxY = Math.max(0, ((scale - 1) / 2) * root.clientHeight);

    const transform = `translate3d(${clamp(off.x, -maxX, maxX).toFixed(2)}px, ${clamp(off.y, -maxY, maxY).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    const filter = `brightness(${s.brightness}) saturate(${s.saturation})`;
    const paint = paintRef.current;
    if (paint.transform !== transform) {
      paint.transform = transform;
      media.style.transform = transform;
    }
    if (paint.filter !== filter) {
      paint.filter = filter;
      media.style.filter = filter;
    }

    const clip = clipRef.current;
    if (clip && s.spotlight) {
      const spot = `${off.sx.toFixed(1)}px ${off.sy.toFixed(1)}px`;
      if (paint.spot !== spot) {
        paint.spot = spot;
        clip.style.setProperty("--mh-spot-x", `${off.sx.toFixed(1)}px`);
        clip.style.setProperty("--mh-spot-y", `${off.sy.toFixed(1)}px`);
      }
    }
  }, []);

  const renderGlyphs = useCallback(() => {
    const boxes = boxesRef.current;
    const states = statesRef.current;
    for (let i = 0; i < glyphRefs.current.length; i += 1) {
      const glyph = glyphRefs.current[i];
      if (!glyph) continue;
      const box = boxes[i];
      const st = states[i];
      if (!box || !st || (st.x === 0 && st.y === 0 && st.s === 1)) {
        if (glyph.hasAttribute("transform")) glyph.removeAttribute("transform");
        continue;
      }
      const s = Math.max(st.s, 0.0001);
      const tx = box.cx * (1 - s) + st.x * (box.cx - box.lc);
      const ty = box.cy * (1 - s) + st.y;
      glyph.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`);
    }
  }, []);

  /** Coloca cada letra de la máscara SVG sobre la letra real del texto. */
  const sync = useCallback(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;

    const cs = window.getComputedStyle(measure);
    const fontPx = parseFloat(cs.fontSize) || 48;
    const rootRect = root.getBoundingClientRect();
    const ratio = root.offsetWidth ? rootRect.width / root.offsetWidth || 1 : 1;
    const upper = cs.textTransform === "uppercase";
    const range = document.createRange();
    const boxes: GlyphBox[] = [];
    let index = 0;

    for (let w = 0; w < wordRefs.current.length; w += 1) {
      const box = wordRefs.current[w];
      const base = baseRefs.current[w];
      const node = box?.firstChild as Text | null | undefined;
      if (!box || !base || !node || node.nodeType !== 3) {
        index += Array.from(box?.textContent ?? "").length;
        continue;
      }
      const boxRect = box.getBoundingClientRect();
      const baseline = base.offsetTop;
      let offset = 0;
      for (const char of Array.from(node.data)) {
        range.setStart(node, offset);
        range.setEnd(node, offset + char.length);
        offset += char.length;
        const r = range.getBoundingClientRect();
        const x = box.offsetLeft + (r.left - boxRect.left) / ratio;
        const width = r.width / ratio;
        boxes[index] = { x, y: baseline, w: width, cx: x + width / 2, cy: baseline - fontPx * 0.36, lc: 0 };
        index += 1;
      }
    }
    const rows = new Map<number, { left: number; right: number }>();
    for (const box of boxes) {
      if (!box) continue;
      const row = rows.get(box.y) ?? { left: Infinity, right: -Infinity };
      row.left = Math.min(row.left, box.x);
      row.right = Math.max(row.right, box.x + box.w);
      rows.set(box.y, row);
    }
    for (const box of boxes) {
      const row = box && rows.get(box.y);
      if (row) box.lc = (row.left + row.right) / 2;
    }
    boxesRef.current = boxes;

    for (let i = 0; i < boxes.length; i += 1) {
      const box = boxes[i];
      const el = glyphRefs.current[i];
      if (!el || !box) continue;
      el.setAttribute("x", box.x.toFixed(2));
      el.setAttribute("y", `${box.y}`);
      el.textContent = upper ? glyphs[i].char.toUpperCase() : glyphs[i].char;
      el.style.fontFamily = cs.fontFamily;
      el.style.fontSize = cs.fontSize;
      el.style.fontWeight = cs.fontWeight;
      el.style.fontStyle = cs.fontStyle;
      el.style.letterSpacing = cs.letterSpacing;
    }
    renderGlyphs();
    place();
    if (boxes.length) root.setAttribute("data-mh-ready", "");
  }, [glyphs, place, renderGlyphs]);

  // Movimiento de la imagen dentro de las letras (deriva, paralaje y foco)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let alive = true;
    const ro = new ResizeObserver(() => sync());
    ro.observe(root);
    document.fonts?.ready.then(() => alive && sync()).catch(() => {});

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const off = offsetRef.current;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = true;
    let hovering = false;

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const s = settingsRef.current;
      const still = !!motionQuery?.matches;

      if (still) {
        off.x = 0;
        off.y = 0;
        off.zoom = 0;
      } else {
        clock += dt;
        const dx = Math.sin(clock * 0.21) * s.drift;
        const dy = Math.cos(clock * 0.17) * s.drift * 0.6;
        const ease = 1 - Math.exp(-dt / 0.18);
        off.x += (off.tx + dx - off.x) * ease;
        off.y += (off.ty + dy - off.y) * ease;
        off.zoom += ((hovering ? s.hoverZoom : 0) - off.zoom) * (1 - Math.exp(-dt / 0.35));
      }

      if (s.spotlight) {
        const w = root.clientWidth;
        const h = root.clientHeight;
        let gx = w / 2;
        let gy = h / 2;
        if (hovering) {
          gx = off.px;
          gy = off.py;
        } else if (!still) {
          gx = w * (0.5 + 0.36 * Math.sin(clock * 0.37));
          gy = h * (0.5 + 0.22 * Math.sin(clock * 0.61 + 0.9));
        }
        if (!off.lit || still) {
          off.sx = gx;
          off.sy = gy;
          off.lit = true;
        } else {
          const follow = 1 - Math.exp(-dt / (hovering ? 0.12 : 0.6));
          off.sx += (gx - off.sx) * follow;
          off.sy += (gy - off.sy) * follow;
        }
      } else {
        off.lit = false;
      }

      place();
      if (visible && !still && alive && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive || !visible) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const onMove = (e: PointerEvent) => {
      const s = settingsRef.current;
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / (r.width || 1)) * 2 - 1;
      const ny = ((e.clientY - r.top) / (r.height || 1)) * 2 - 1;
      off.tx = clamp(nx, -1, 1) * -Math.max(0, s.parallax);
      off.ty = clamp(ny, -1, 1) * -Math.max(0, s.parallax);
      off.px = ((e.clientX - r.left) / (r.width || 1)) * root.clientWidth;
      off.py = ((e.clientY - r.top) / (r.height || 1)) * root.clientHeight;
    };
    const onEnter = (e: PointerEvent) => {
      hovering = e.pointerType !== "touch";
      onMove(e);
      wake();
    };
    const onLeave = () => {
      hovering = false;
      off.tx = 0;
      off.ty = 0;
      wake();
    };
    const onVisibility = () => {
      if (!document.hidden) wake();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(root);

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerenter", onEnter, { passive: true });
    root.addEventListener("pointerleave", onLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      raf = 0;
      wakeRef.current = () => {};
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [place, sync]);

  useLayoutEffect(() => {
    sync();
  }, [sync, words]);

  // Entrada de las letras
  useLayoutEffect(() => {
    const root = rootRef.current;
    const layer = revealRef.current;
    if (!root || !layer) return undefined;
    const states: GlyphState[] = glyphs.map(() => ({ x: 0, y: 0, s: 1 }));
    statesRef.current = states;
    if (!states.length) return undefined;

    const em = () => parseFloat(window.getComputedStyle(root).fontSize) || 48;
    const letterDelay = (i: number) => i * stagger * 0.35;

    const settle = () => {
      states.forEach((st) => {
        st.x = 0;
        st.y = 0;
        st.s = 1;
      });
      renderGlyphs();
      layer.style.opacity = "";
      layer.style.filter = "";
    };

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reveal === "none" || reduce) {
      settle();
      return undefined;
    }

    // Posición de partida, antes de pintar
    const size = em();
    if (reveal === "scale") {
      states.forEach((st) => {
        st.y = size * 0.1;
        st.s = 0;
      });
    } else {
      states.forEach((st) => {
        st.x = 0.22;
      });
      layer.style.opacity = "0";
      layer.style.filter = `blur(${(size * 0.3).toFixed(2)}px)`;
    }
    renderGlyphs();

    let cancelled = false;
    let delay = 0;

    const play = async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      tweenRef.current?.kill();
      if (reveal === "scale") {
        tweenRef.current = gsap.to(states, {
          y: 0,
          s: 1,
          duration,
          delay,
          stagger: letterDelay,
          ease: "expo.out",
          onUpdate: renderGlyphs,
        });
      } else {
        const focus = { blur: size * 0.3, opacity: 0 };
        const timeline = gsap.timeline({ delay, onUpdate: renderGlyphs });
        timeline.to(states, { x: 0, duration: duration * 1.2, ease: "expo.out", stagger: letterDelay }, 0);
        timeline.to(
          focus,
          {
            blur: 0,
            opacity: 1,
            duration: duration * 1.2,
            ease: "power2.out",
            onUpdate: () => {
              layer.style.filter = focus.blur > 0.05 ? `blur(${focus.blur.toFixed(2)}px)` : "";
              layer.style.opacity = focus.opacity.toFixed(3);
            },
          },
          0
        );
        tweenRef.current = timeline;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        play().catch(settle);
      },
      { threshold: 0.25 }
    );
    // Con la intro en pantalla, la entrada empieza cuando se abre
    const stopWaiting = afterIntro((waited) => {
      delay = waited ? introDelay : 0;
      io.observe(root);
    });
    return () => {
      cancelled = true;
      stopWaiting();
      io.disconnect();
      tweenRef.current?.kill();
    };
  }, [reveal, duration, stagger, introDelay, glyphs, renderGlyphs]);

  let wordIndex = 0;

  return (
    <h1 ref={rootRef} id={id} className={`mh relative ${className}`.trim()} style={style}>
      <span ref={measureRef} className="mh-measure">
        {lines.map((line, l) => (
          <span key={l} className={`mh-line ${lineClassNames[l] ?? ""}`.trim()}>
            {line.map((word, w) => {
              const i = wordIndex++;
              return (
                <span
                  key={w}
                  ref={(el) => {
                    wordRefs.current[i] = el;
                  }}
                  className="mh-word"
                >
                  {word}
                  <i
                    ref={(el) => {
                      baseRefs.current[i] = el;
                    }}
                    className="mh-base"
                  />
                  {w < line.length - 1 ? " " : null}
                </span>
              );
            })}
            {/* El espacio separa las líneas en el nombre accesible */}
            {l < lines.length - 1 ? (
              <>
                {" "}
                <br />
              </>
            ) : null}
          </span>
        ))}
      </span>

      <svg className="mh-defs" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            {glyphs.map((glyph, i) => (
              <text
                key={i}
                ref={(el) => {
                  glyphRefs.current[i] = el;
                }}
              >
                {glyph.char}
              </text>
            ))}
          </clipPath>
        </defs>
      </svg>

      <span ref={revealRef} className="mh-layer" aria-hidden="true">
        <span
          ref={clipRef}
          className="mh-layer"
          style={{ clipPath: `url(#${clipId})`, ["--mh-spot-r" as string]: `${Math.max(1, spotlightRadius)}px` } as CSSProperties}
        >
          <span ref={mediaRef} className="mh-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" draggable={false} decoding="async" />
          </span>
          {spotlight ? (
            <>
              <span className="mh-spot mh-spot-tone" style={{ maskImage: SPOT_MASK, WebkitMaskImage: SPOT_MASK }} />
              <span className="mh-spot mh-spot-dim" style={{ maskImage: SPOT_MASK, WebkitMaskImage: SPOT_MASK }} />
            </>
          ) : null}
        </span>
      </span>
    </h1>
  );
}
