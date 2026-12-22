/**
 * Longitud y puntos de un trazado SVG hecho solo de rectas (M, L) y arcos de
 * circunferencia menores o iguales a media vuelta (A). Da lo mismo que
 * `getTotalLength()` y `getPointAtLength()`, que en trazados largos cuestan
 * cientos de milisegundos porque recorren el trazo entero en cada llamada.
 */
export function measurePath(d: string) {
  type Piece = { from: number; length: number; at: (t: number) => { x: number; y: number } };
  const pieces: Piece[] = [];
  let total = 0;
  let x = 0;
  let y = 0;
  const add = (length: number, at: Piece["at"]) => {
    if (length > 0) pieces.push({ from: total, length, at });
    total += length;
  };

  for (const [, op, args] of d.matchAll(/([MLA])([^MLA]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    const [x0, y0] = [x, y];
    [x, y] = n.slice(-2);
    if (op === "M") continue;
    const [dx, dy] = [x - x0, y - y0];
    const chord = Math.hypot(dx, dy);
    if (op === "L") {
      add(chord, (t) => ({ x: x0 + dx * t, y: y0 + dy * t }));
      continue;
    }
    // Radio ampliado si no llega a la cuerda, como manda SVG
    const r = Math.max(n[0], chord / 2);
    const side = n[4] ? 1 : -1;
    const h = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4)) * side;
    const cx = x0 + dx / 2 - (dy / (chord || 1)) * h;
    const cy = y0 + dy / 2 + (dx / (chord || 1)) * h;
    const start = Math.atan2(y0 - cy, x0 - cx);
    const turn = 2 * Math.asin(Math.min(1, chord / (2 * r))) * side;
    add(Math.abs(turn) * r, (t) => ({ x: cx + r * Math.cos(start + turn * t), y: cy + r * Math.sin(start + turn * t) }));
  }

  // Las consultas van en orden creciente: se sigue desde el último tramo
  let i = 0;
  return {
    total,
    at(length: number) {
      if (pieces[i] && length < pieces[i].from) i = 0;
      while (i < pieces.length - 1 && length > pieces[i].from + pieces[i].length) i++;
      const p = pieces[i];
      return p.at(Math.min(1, Math.max(0, (length - p.from) / p.length)));
    },
  };
}
