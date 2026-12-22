"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";
import { measurePath } from "@/lib/path-length";

type Corner = { x: number; y: number; r?: number };
type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number };

/** Parte horizontal o hacia arriba del trazo que «gasta» scroll, frente a la que baja. */
const SIDEWAYS = 0.3;
/** Altura del viewport a la que va la punta de la línea. */
const TIP_AT = 0.8;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const f1 = (v: number) => v.toFixed(1);

/**
 * Tramos rectos unidos por arcos de circunferencia tangentes: el trazo sale
 * limpio, sin las ondulaciones de una curva que pasa por puntos sueltos.
 * `r` es el radio que se quiere en cada esquina; si el tramo no da para
 * tanto, se reduce. Continúa desde el punto actual del trazado (el primero).
 */
function corners(pts: Corner[]): string {
  const n = pts.length;
  let d = "";
  for (let i = 1; i < n - 1; i++) {
    const [p0, p1, p2] = [pts[i - 1], pts[i], pts[i + 1]];
    const ax = p1.x - p0.x;
    const ay = p1.y - p0.y;
    const bx = p2.x - p1.x;
    const by = p2.y - p1.y;
    const la = Math.hypot(ax, ay);
    const lb = Math.hypot(bx, by);
    const phi = la && lb ? Math.acos(clamp((ax * bx + ay * by) / (la * lb), -1, 1)) : 0;
    if (!p1.r || phi < 1e-3) {
      d += `L${f1(p1.x)} ${f1(p1.y)}`;
      continue;
    }
    const tan = Math.tan(phi / 2);
    // Cada tramo se reparte entre las dos esquinas que lo comparten (el primero y el último, enteros)
    const t = Math.min(p1.r * tan, i === 1 ? la : la / 2, i === n - 2 ? lb : lb / 2);
    const r = t / tan;
    const sweep = ax * by - ay * bx > 0 ? 1 : 0;
    d +=
      `L${f1(p1.x - (ax / la) * t)} ${f1(p1.y - (ay / la) * t)}` +
      `A${f1(r)} ${f1(r)} 0 0 ${sweep} ${f1(p1.x + (bx / lb) * t)} ${f1(p1.y + (by / lb) * t)}`;
  }
  return d + `L${f1(pts[n - 1].x)} ${f1(pts[n - 1].y)}`;
}

/**
 * Recorrido de la línea, en coordenadas del contenedor, hecho solo de rectas
 * y arcos (2026-12-04: el propietario la quería sin imperfecciones). Entra por
 * la izquierda por el hueco entre el manifiesto y los datos, da una vuelta
 * completa (un lazo, circunferencia exacta) y sigue recta hacia la derecha;
 * baja por el margen derecho, vuelve hacia la izquierda entre las dos
 * secciones hasta el hueco entre «PUEDES» y «CONTRATAR», baja por él cruzando
 * el titular de arriba abajo y, bajo el titular, gira y sale por la izquierda:
 * su final no se ve. En escritorio el lazo va en la columna vacía a la
 * izquierda del manifiesto; en móvil y tableta, sobre el final del manifiesto.
 */
function route(
  W: number,
  sw: number,
  a: { m: Box; f: Box; head: Box; h: Box; gapX: number; below: number },
  desktop: boolean
): string {
  const { m, f, head, h, gapX, below } = a;
  const yGap = (m.bottom + f.top) / 2;
  let R: number, cx: number;
  if (desktop) {
    R = clamp(Math.min((m.left - f.left) / 2 - sw, (yGap - m.top) / 2), 36, 120);
    cx = (f.left + m.left) / 2;
  } else {
    R = clamp(Math.min(W * 0.15, (yGap - m.top) / 2), 24, 72);
    cx = Math.max(W * 0.24, R + sw);
  }
  const rt = Math.min(90, W * 0.12);
  const xRight = W - Math.max(sw * 0.8, (W - f.right) * 0.5);
  const yCross = (f.bottom + head.top) / 2;
  // Bajo el titular: a medio camino de lo que haya debajo
  const yExit = (h.bottom + below) / 2;
  const x = clamp(gapX, rt + sw, xRight - rt - sw);

  // Lazo: llega por la izquierda, sube por la derecha de la circunferencia,
  // baja por la izquierda y vuelve al mismo punto, en la misma dirección
  const loop =
    `M${f1(-sw * 2)} ${f1(yGap)}L${f1(cx)} ${f1(yGap)}` +
    `A${f1(R)} ${f1(R)} 0 0 0 ${f1(cx)} ${f1(yGap - 2 * R)}` +
    `A${f1(R)} ${f1(R)} 0 0 0 ${f1(cx)} ${f1(yGap)}`;

  return (
    loop +
    corners([
      { x: cx, y: yGap },
      // Margen derecho, junto a los datos
      { x: xRight, y: yGap, r: rt },
      // De vuelta hacia la izquierda, entre las dos secciones
      { x: xRight, y: yCross, r: rt },
      // Baja por el hueco entre las dos palabras; gira justo bajo el titular
      { x, y: yCross, r: rt },
      { x, y: yExit, r: Math.max(8, yExit - h.bottom) },
      { x: -sw * 2, y: yExit },
    ])
  );
}

/**
 * Línea que se dibuja con el scroll, desde «Enfoque» hasta el titular de
 * servicios, que cruza de arriba abajo entre «PUEDES» y «CONTRATAR» para
 * salir por la izquierda (referencia: lusion.co, por petición del
 * propietario, 2026-11-16, 2026-11-25 y 2026-12-04). Solo rectas y arcos.
 * Envuelve las dos secciones: el SVG va encima de ellas, fuera de sus cajas
 * (que recortan lo que sobresale), y con `mix-blend-mode: multiply`, de modo
 * que el texto oscuro se sigue leyendo donde la línea lo cruza.
 *
 * El trazado se calcula en el cliente a partir de la posición real de los
 * bloques (manifiesto, datos y cabecera de servicios) y se rehace
 * cuando cambia el tamaño del contenedor. El avance sigue una tabla que
 * reparte el scroll a lo largo del trazo, para que la punta acompañe a la
 * lectura también en los tramos horizontales. Decorativa: sin JS no aparece;
 * con movimiento reducido se ve entera y quieta.
 */
export function ScrollLine({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const grad = useRef<SVGLinearGradientElement>(null);
  const table = useRef<{ tau: Float32Array; len: Float32Array; total: number } | null>(null);
  const last = useRef({ top: 0, viewport: 0 });
  const reduced = useReducedMotion();

  const draw = (top: number, viewport: number) => {
    last.current = { top, viewport };
    const t = table.current;
    const el = path.current;
    if (!t || !el) return;
    let drawn = t.total;
    if (!reduced) {
      const y = viewport * TIP_AT - top;
      const { tau, len } = t;
      const n = tau.length;
      if (y <= tau[0]) drawn = 0;
      else if (y < tau[n - 1]) {
        let lo = 0;
        let hi = n - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (tau[mid] <= y) lo = mid;
          else hi = mid;
        }
        const span = tau[hi] - tau[lo] || 1;
        drawn = len[lo] + ((y - tau[lo]) / span) * (len[hi] - len[lo]);
      }
    }
    el.style.strokeDashoffset = (t.total - drawn).toFixed(1);
    el.style.opacity = drawn > 0.5 ? "1" : "0";
  };

  useEffect(() => {
    const box = wrap.current;
    const root = svg.current;
    const el = path.current;
    if (!box || !root || !el) return;
    let raf = 0;
    let idle = 0;

    const build = () => {
      raf = 0;
      // En teléfono no se dibuja: cruzaba el texto (globals.css, bloque «MÓVIL»)
      if (window.innerWidth < 768) return;
      const origin = box.getBoundingClientRect();
      const W = origin.width;
      const H = origin.height;
      const find = (sel: string): Box | null => {
        const node = box.querySelector(sel);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return {
          left: r.left - origin.left,
          right: r.right - origin.left,
          top: r.top - origin.top,
          bottom: r.bottom - origin.top,
          width: r.width,
          height: r.height,
        };
      };
      const m = find('[data-line="manifesto"]');
      const f = find('[data-line="facts"]');
      const head = find('[data-line="head"]');
      const h = find('[data-line="head"] h2');
      const lead = find('[data-line="head"] .t-lead');
      const c = find('[data-line="console"]');
      if (!W || !m || !f || !head || !h || !lead || !c) return;

      // Hueco entre «PUEDES» y «CONTRATAR»: las dos últimas palabras del
      // titular (máscaras `.w` de <Words>), si van en la misma línea
      const words = [...box.querySelectorAll('[data-line="head"] h2 .w')].map((w) => w.getBoundingClientRect());
      const nw = words.length;
      const sameLine = (i: number, j: number) => Math.abs(words[i].top - words[j].top) < words[i].height / 2;
      const pair = nw >= 2 && sameLine(nw - 2, nw - 1) ? nw - 2 : nw >= 2 && sameLine(0, 1) ? 0 : -1;
      const gapX = pair >= 0 ? (words[pair].right + words[pair + 1].left) / 2 - origin.left : h.left + h.width / 2;
      // Lo que hay justo debajo del titular: la entrada (móvil) o la consola (escritorio)
      const below = lead.top >= h.bottom - 1 ? lead.top : c.top;

      const sw = clamp(W * 0.03, 16, 44);
      const desktop = W >= 1024 && m.left - f.left > 150;
      const d = route(W, sw, { m, f, head, h, gapX, below }, desktop);
      // Mismo trazado (la caja avisa también por cambios que no lo mueven): no se rehace
      const same = table.current && el.getAttribute("d") === d;
      root.setAttribute("viewBox", `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
      grad.current?.setAttribute("y2", H.toFixed(1));
      if (same) return draw(origin.top, window.innerHeight);
      el.setAttribute("d", d);
      el.setAttribute("stroke-width", sw.toFixed(1));

      // Tabla scroll → longitud dibujada
      const line = measurePath(d);
      const total = line.total;
      const n = Math.max(2, Math.ceil(total / 14));
      const tau = new Float32Array(n);
      const len = new Float32Array(n);
      let prev = line.at(0);
      const y0 = prev.y;
      let acc = 0;
      for (let i = 1; i < n; i++) {
        const l = (total * i) / (n - 1);
        const p = line.at(l);
        const down = Math.max(0, p.y - prev.y);
        acc += down + SIDEWAYS * (Math.hypot(p.x - prev.x, p.y - prev.y) - down);
        tau[i] = acc;
        len[i] = l;
        prev = p;
      }
      const k = acc > 0 ? (prev.y - y0) / acc : 1;
      for (let i = 0; i < n; i++) tau[i] = y0 + tau[i] * k;
      table.current = { tau, len, total };
      el.style.strokeDasharray = `${total.toFixed(1)} ${(total + 10).toFixed(1)}`;
      draw(origin.top, window.innerHeight);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(build);
    };
    // El primer cálculo espera a un rato libre: mide dos secciones enteras
    const ro = new ResizeObserver(schedule);
    const start = () => ro.observe(box);
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(start, { timeout: 2500 });
    else start();

    return () => {
      if (idle) window.cancelIdleCallback(idle);
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // `draw` solo depende de refs y de `reduced`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useScrollFrame(wrap, (f) => draw(f.top, f.viewport), !reduced);

  return (
    <div ref={wrap} className="relative">
      {children}
      <svg ref={svg} aria-hidden className="scroll-line" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient ref={grad} id="scroll-line-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f78ff" />
            <stop offset="1" stopColor="#2257e6" />
          </linearGradient>
        </defs>
        <path ref={path} stroke="url(#scroll-line-ink)" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0 }} />
      </svg>
    </div>
  );
}
