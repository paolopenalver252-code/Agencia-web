/**
 * Renderiza los escenarios de los proyectos y del CRM con scripts/scenes/studio.js.
 * No hace falta servidor. Uso: node scripts/render-scenes.mjs [nombre…]
 *      --draft: pocas muestras, para ver la composición
 *      --out <carpeta>: otra carpeta de salida
 */
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const draft = args.includes("--draft");
const at = args.indexOf("--out");
const OUT = at > -1 ? args.splice(at, 2)[1] : null;
const rest = args.filter((a) => !a.startsWith("--"));
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png" };

const browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }).catch(() => chromium.launch());
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.route("http://estudio.test/**", (r) => {
  const p = new URL(r.request().url()).pathname.slice(1);
  if (!p) return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/scripts/scenes/studio.js"></script>` });
  return fs.existsSync(p) ? r.fulfill({ contentType: TYPES[path.extname(p)], body: fs.readFileSync(p) }) : r.fulfill({ status: 404 });
});
await page.goto("http://estudio.test/");
await page.waitForFunction(() => window.studio);
const png = async (fn, arg) => Buffer.from((await page.evaluate(fn, arg)).split(",")[1], "base64");

const P = "/public/images/proyectos/";
const SETS = {
  "sensauto-motor": { build: "sensauto" }, "atom-sport": { build: "atom" }, "pisos-y-casas": { build: "pisos" }, "amar-estudio-pilates": { build: "amar" },
  crm: { build: "crm", images: { desk: "/public/images/software/crm-pantalla.webp" } },
  "crm-ficha": { build: "ficha", images: {}, size: [1600, 1500] },
};
const dir = OUT ?? "public/images/escenarios";
fs.mkdirSync(dir, { recursive: true });
for (const name of rest.length ? rest : Object.keys(SETS)) {
  const t = Date.now();
  const images = SETS[name].images ?? { desk: `${P}${name}-escritorio.webp`, phone: `${P}${name}-movil.webp` };
  const [w, h] = SETS[name].size ?? [2880, 1620];
  const buf = await png((o) => window.studio.renderSet(o), { w: draft ? Math.round(w / 2.4) : w, h: draft ? Math.round(h / 2.4) : h, samples: draft ? 32 : 96, build: SETS[name].build, images });
  await sharp(buf).resize(Math.round(w / (draft ? 2.4 : 1.2))).webp({ quality: 84, effort: 5 }).toFile(`${dir}/${name}.webp`);
  console.log(name, ((Date.now() - t) / 1000).toFixed(1) + " s");
}
await browser.close();
