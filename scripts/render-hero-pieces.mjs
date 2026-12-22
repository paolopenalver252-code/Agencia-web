// Piezas sueltas del objeto del hero para móvil, con transparencia, de la misma escena que el 3D
// (components/home/hero-object.ts). En teléfono no se carga Three.js: hero-pieces.tsx las compone en CSS.
// Uso: node scripts/render-hero-pieces.mjs → public/images/hero/piezas/*.webp + lib/hero-pieces.json
import { stripTypeScriptTypes } from "node:module";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const OUT = "public/images/hero/piezas";
/** Lado del cuadro (4,6 unidades, como el de la imagen fija) en píxeles. */
const SIDE = 1100;
const [w, h, r] = [1000, 1600, 2];
const unit = (h * 0.52) / 3.85;
const side = Math.round(4.6 * unit * r);
const crop = { left: Math.round((w / 2) * r - side / 2), top: Math.round(h * 0.63 * r - side / 2), width: side, height: side };

const page$ = `<!doctype html><canvas id="c"></canvas>
<script type="importmap">{"imports":{"three":"/m/three/build/three.module.js","three/addons/":"/m/three/examples/jsm/"}}</script>
<script type="module">import { createHeroObject } from "/scene.js"; import { Color, Vector3 } from "three";
const c = document.getElementById("c"); const o = createHeroObject(c, { rich: false }); o.resize(${w}, ${h}, ${r}); const s = { time: 0, x: 0, y: 0, progress: 0, enter: 0 }; o.render(s); const k = o.inside;
const draw = k.renderer.render.bind(k.renderer);
window.shot = (only, bg) => { k.background.set(bg); k.pieces.forEach((p, i) => (p.mesh.visible = only === null || i === only)); k.shadow.visible = only === null || only === -1; draw(k.scene, k.camera); return c.toDataURL("image/png"); };
window.info = () => k.pieces.map((p) => { const at = (a) => k.object.localToWorld(p.home.clone().addScaledVector(p.away, a)); const px = (v) => { const q = v.clone().project(k.camera); return [((q.x + 1) / 2) * ${w}, ((1 - q.y) / 2) * ${h}]; }; const a = px(at(0)), b = px(at(1)); return { depth: k.camera.position.distanceTo(at(0)), move: [((b[0] - a[0]) / ${4.6 * unit}) * 100, ((b[1] - a[1]) / ${4.6 * unit}) * 100] }; });
window.ok = 1;</script>`;
const server = createServer(async (req, res) => {
  const js = (body) => res.writeHead(200, { "content-type": "text/javascript" }).end(body);
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(page$);
  if (req.url === "/scene.js") {
    // Asa a las tripas de la escena, solo para este script
    const code = stripTypeScriptTypes(await readFile("components/home/hero-object.ts", "utf8")).replace(/\r\n/g, "\n");
    const open = "  return {\n    resize(";
    if (!code.includes(open)) throw new Error("hero-object.ts ha cambiado: no encuentro su return");
    return js(code.replace(open, "  return {\n    inside: { renderer, scene, camera, object, pieces, shadow, background },\n    resize("));
  }
  if (req.url.startsWith("/m/three/")) return js(await readFile(`node_modules/${req.url.slice(3)}`));
  res.writeHead(404).end();
}).listen(0);
const browser = await chromium.launch({ channel: "msedge", args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log(e.message));
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction("window.ok", null, { timeout: 15000 });
const raw = async (only, bg) =>
  sharp(Buffer.from((await page.evaluate(([a, b]) => window.shot(a, b), [only, bg])).split(",")[1], "base64")).extract(crop).removeAlpha().raw().toBuffer();

/** Transparencia exacta: la misma pieza sobre negro y sobre blanco. */
async function cut(only) {
  const [k, l] = [await raw(only, "#000000"), await raw(only, "#ffffff")];
  const out = Buffer.alloc(side * side * 4);
  for (let i = 0; i < side * side; i++) {
    const a = 1 - (l[i * 3] - k[i * 3] + l[i * 3 + 1] - k[i * 3 + 1] + l[i * 3 + 2] - k[i * 3 + 2]) / 765;
    if (a < 0.004) continue;
    for (let j = 0; j < 3; j++) out[i * 4 + j] = Math.min(255, k[i * 3 + j] / a);
    // La sombra llega al borde del cuadro: se desvanece antes, sin corte
    const fade = only === -1 ? Math.min(1, (side - 1 - Math.floor(i / side)) / (side * 0.075)) : 1;
    out[i * 4 + 3] = Math.min(255, Math.round(a * fade * fade * (3 - 2 * fade) * 255));
  }
  return sharp(out, { raw: { width: side, height: side, channels: 4 } }).resize(SIDE).png().toBuffer();
}

await mkdir(OUT, { recursive: true });
const info = await page.evaluate(() => window.info());
const names = ["sombra", ...info.map((_, i) => `pieza-${i + 1}`)];
const list = [];
let total = 0;
for (const [i, name] of names.entries()) {
  const { data, info: t } = await sharp(await cut(i - 1)).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).toBuffer({ resolveWithObject: true });
  const file = await sharp(data).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(`${OUT}/${name}.webp`);
  total += file.size;
  const pct = (v) => +((v / SIDE) * 100).toFixed(2);
  list.push({ name, left: pct(-t.trimOffsetLeft), top: pct(-t.trimOffsetTop), width: pct(t.width), move: i ? info[i - 1].move.map((v) => +v.toFixed(1)) : [0, 0], depth: i ? info[i - 1].depth : 99 });
}
// De la más lejana a la más cercana
list.sort((a, b) => b.depth - a.depth);
await writeFile("lib/hero-pieces.json", JSON.stringify(list.map(({ name, left, top, width, move }) => ({ name, left, top, width, move })), null, 2) + "\n");
console.log(list.map((p) => `${p.name} ${p.width}% → ${p.move}`).join("\n"), `\n${Math.round(total / 1024)} KB`);

if (process.argv.includes("--test")) {
  const dir = process.argv.at(-1);
  const whole = await sharp(await raw(null, "#f6f7fc"), { raw: { width: side, height: side, channels: 3 } }).resize(700).png().toBuffer();
  const px = (v) => Math.round((v / 100) * 1100);
  const flat = await sharp({ create: { width: 1100, height: 1100, channels: 3, background: "#f6f7fc" } })
    .composite(await Promise.all(list.map(async (p) => ({ input: await readFile(`${OUT}/${p.name}.webp`), left: px(p.left), top: px(p.top) }))))
    .png()
    .toBuffer();
  await sharp({ create: { width: 1406, height: 700, channels: 3, background: "#f0a" } })
    .composite([{ input: whole, left: 0, top: 0 }, { input: await sharp(flat).resize(700).toBuffer(), left: 706, top: 0 }])
    .png()
    .toFile(`${dir}/piezas.png`);
}
await browser.close();
server.close();
