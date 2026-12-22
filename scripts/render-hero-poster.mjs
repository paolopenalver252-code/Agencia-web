// Imagen fija del hero, renderizada con la misma escena que el 3D (components/home/hero-object.ts).
// Uso: node scripts/render-hero-poster.mjs            → public/images/hero/objeto.webp
//      node scripts/render-hero-poster.mjs --test DIR  → varios momentos del recorrido, para revisarlos
import { stripTypeScriptTypes } from "node:module";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const test = process.argv.includes("--test") ? process.argv.at(-1) : null;
const page$ = `<!doctype html><style>body{margin:0}canvas{display:block}</style><canvas id="c"></canvas>
<script type="importmap">{"imports":{"three":"/m/three/build/three.module.js","three/addons/":"/m/three/examples/jsm/"}}</script>
<script type="module">import { createHeroObject } from "/scene.js"; const c = document.getElementById("c"); const o = {};
window.shot = (rich, w, h, r, s) => { c.style.width = w + "px"; c.style.height = h + "px"; const k = String(rich); o[k] ??= createHeroObject(c, { rich }); o[k].resize(w, h, r); const t = performance.now(); o[k].render({ time: 0, x: 0, y: 0, progress: 0, enter: 0, ...s }); return c.toDataURL("image/png"); }; window.ok = 1;</script>`;
const server = createServer(async (req, res) => {
  const js = (body) => res.writeHead(200, { "content-type": "text/javascript" }).end(body);
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(page$);
  if (req.url === "/scene.js") return js(stripTypeScriptTypes(await readFile("components/home/hero-object.ts", "utf8")));
  if (req.url.startsWith("/m/three/")) return js(await readFile(`node_modules/${req.url.slice(3)}`));
  res.writeHead(404).end();
}).listen(0);
const browser = await chromium.launch({ channel: "msedge", args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"] });
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 400)));
page.on("pageerror", (e) => console.log(e.message));
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction("window.ok", null, { timeout: 15000 });
const shot = async (...a) => Buffer.from((await page.evaluate((v) => window.shot(...v), a)).split(",")[1], "base64");

if (test) {
  const tiles = process.env.QUICK ? [] : [[true, { progress: 0 }], [true, { progress: 0.2 }], [true, { progress: 0.41 }], [true, { progress: 0.65 }], [true, { progress: 0.9 }], [true, { enter: 1 }], [true, { x: -1, y: -1 }], [true, { x: 1, y: 1 }]];
  const parts = [];
  for (const [i, [rich, s]] of tiles.entries()) parts.push({ input: await sharp(await shot(rich, 1440, 830, 1, s)).resize(720).toBuffer(), left: (i % 4) * 724, top: Math.floor(i / 4) * 420 });
  await sharp({ create: { width: 2896, height: 836, channels: 3, background: "#f0a" } }).composite(parts).png().toFile(`${test}/objeto-test.png`);
  await sharp(await shot(true, 1056, 501, 2, {})).extract({ left: 1220, top: 0, width: 892, height: 1002 }).toFile(`${test}/objeto-captura.png`);
} else {
  await mkdir("public/images/hero", { recursive: true });
  // Cuadro de 4,6 unidades alrededor del objeto: el mismo encuadre que calcula la escena
  // (hero-object.ts, `unit`, cx y cy) y que repite .hero-still en globals.css
  const [w, h, r] = [1000, 1600, 2];
  const unit = (h * 0.52) / 3.85;
  const side = Math.round(4.6 * unit * r);
  const left = Math.round((w / 2) * r - side / 2);
  const top = Math.round(h * 0.63 * r - side / 2);
  const info = await sharp(await shot(true, w, h, r, {})).extract({ left, top, width: side, height: side }).resize(1500).webp({ quality: 88, effort: 6 }).toFile("public/images/hero/objeto.webp");
  console.log(`${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
await browser.close();
server.close();
