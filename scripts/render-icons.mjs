// Genera los iconos a partir del símbolo (lib/brand-mark.json):
//   app/icon.svg        favicon vectorial sin fondo; en modo oscuro aparece detrás la misma
//                       pastilla blanca que en el ICO (el símbolo no cambia de color: su
//                       negro no se vería sobre una pestaña oscura)
//   app/favicon.ico     16, 32 y 48 px (PNG dentro del ICO) sobre una pastilla blanca: el
//                       que usan Safari y, a menudo, Google; se ve sobre cualquier fondo
//   app/apple-icon.png  180 px sobre blanco (iOS no admite transparencia)
//   public/logo.png     512 px sobre blanco: el `logo` de los datos estructurados (Google)
// El símbolo lleva siempre los colores del logotipo (lib/brand-mark.json, `colors`).
// Uso: node scripts/render-icons.mjs
import fs from "node:fs";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const M = JSON.parse(fs.readFileSync(new URL("lib/brand-mark.json", root), "utf8"));
const { top: TOP, bottom: BOTTOM } = M.colors;

/** El símbolo centrado en un cuadrado de `side` unidades, con `pad` de margen. */
function mark(side, pad) {
  const scale = (side - pad * 2) / Math.max(M.width, M.height);
  const tx = (side - M.width * scale) / 2;
  const ty = (side - M.height * scale) / 2;
  return `<g transform="translate(${+tx.toFixed(3)} ${+ty.toFixed(3)}) scale(${+scale.toFixed(5)})"><path class="b" d="${M.navy}"/><path fill="url(#f)" d="${M.lip}"/><path class="t" d="${M.black}"/></g>`;
}

function svg(content, extraStyle = "", side = 128) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}"><style>.t{fill:${TOP}}.b{fill:${BOTTOM}}.s{stop-color:${TOP}}${extraStyle}</style><defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="${M.lipFade[0]}" x2="${M.lipFade[1]}" y1="0" y2="0"><stop offset="0" class="s" stop-opacity="0"/><stop offset="1" class="s"/></linearGradient></defs>${content}</svg>`;
}

/** Pastilla blanca con el símbolo dentro. */
const tile = (pad, radius = 28) => `<rect width="128" height="128" rx="${radius}" fill="#ffffff"/>${mark(128, pad)}`;

const png = (s, size) => sharp(Buffer.from(s), { density: 72 * (size / 128) * 4 }).resize(size, size).png().toBuffer();

/** ICO con imágenes PNG (lo admiten todos los navegadores actuales). */
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + i * 16;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2);
    head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

// Favicon SVG: sin fondo, el símbolo ocupa casi todo el cuadrado (a 16 px cada
// píxel cuenta); en modo oscuro, la pastilla del ICO
fs.writeFileSync(
  new URL("app/icon.svg", root),
  svg(
    `<g class="l">${mark(128, 4)}</g><g class="d">${tile(13)}</g>`,
    ".d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:inline}}",
  ) + "\n",
);
const sizes = [16, 32, 48];
fs.writeFileSync(new URL("app/favicon.ico", root), ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(svg(tile(13)), size) })))));
fs.writeFileSync(new URL("app/apple-icon.png", root), await png(svg(tile(22, 0)), 180));
fs.writeFileSync(new URL("public/logo.png", root), await png(svg(tile(14, 0)), 512));
console.log("iconos generados");
