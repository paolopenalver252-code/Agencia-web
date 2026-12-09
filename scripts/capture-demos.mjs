// Fotografía el hero de cada demo publicada para el carrusel de la portada.
// Las URL son las de lib/content/demos.ts; los recortes van en píxeles de la
// captura a 1440×900.
//
// Las demos que aún no están publicadas se fotografían desde su carpeta local
// (junto a la de esta web, en el escritorio): `local(...)` abre su index.html y
// `served(...)` sirve una carpeta compilada (Tu Belleza Holística es Astro:
// antes, `npm run build` en su carpeta). Cámbialas por su URL cuando se
// publiquen, también en lib/content/demos.ts.
//
// La web de Potenaris no muestra precios ni «gratis», tampoco dentro de una
// imagen. Atom Sport se recorta para dejar fuera sus tarifas. En Pisos y Casas
// se oculta, antes de la captura, el pie de foto del hero, que lleva el precio
// de un inmueble (`hide`: un selector, o una expresión para ocultar el bloque
// de texto más pequeño que la contenga): ningún recorte lo deja fuera sin cortar
// el titular. Revisa siempre las capturas: las demos cambian.
//
// Uso: node scripts/capture-demos.mjs [slug ...]   (sin slugs, todas)
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const local = (folder) => new URL(`../../${folder}/index.html`, import.meta.url).href;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};
const servers = [];
/** Sirve una carpeta compilada (con rutas absolutas, como /_astro/…) en un puerto libre. */
const served = (folder) => async () => {
  const root = fileURLToPath(new URL(`../../${folder}/`, import.meta.url));
  const server = createServer(async (req, res) => {
    let path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!path.startsWith(root)) return res.writeHead(403).end();
    try {
      if ((await stat(path)).isDirectory()) path = join(path, "index.html");
      res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(await readFile(path));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}/`;
};

const out = "public/images/trabajos";
const WIDTH = 960;
const DEMOS = [
  { slug: "tu-belleza-holistica", url: served("seleni web/dist") },
  { slug: "atom-sport", url: "https://atomsport.vercel.app/", crop: { left: 80, top: 0, width: 1280, height: 800 } },
  { slug: "dosban-motor", url: "https://dosbanmotor.vercel.app/" },
  { slug: "sensauto-motor", url: local("sensauto motor") },
  { slug: "pisos-y-casas", url: local("inmobiliaria pisosycasas"), hide: ".hero__caption" },
  { slug: "amar-estudio-pilates", url: local("Amar studio pilates") },
];

await mkdir(out, { recursive: true });
// Sin los navegadores de Playwright descargados, usa Edge (viene con Windows)
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const only = process.argv.slice(2);
for (const { slug, url, crop, hide } of DEMOS.filter((d) => !only.length || only.includes(d.slug))) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "es-ES" });
  const page = await context.newPage();
  await page.goto(typeof url === "function" ? await url() : url, { waitUntil: "load", timeout: 45000 });
  // Las demos tienen su propia entrada animada: se espera a que acabe.
  await page.waitForTimeout(6500);
  if (typeof hide === "string") {
    const hidden = await page.$$eval(hide, (els) => els.map((el) => (el.style.visibility = "hidden")).length);
    if (!hidden) throw new Error(`${slug}: no se encontró ${hide}`);
  } else if (hide) {
    // Oculta el bloque de texto más pequeño que contiene la expresión.
    const hidden = await page.evaluate(
      ([source, flags]) => {
        const re = new RegExp(source, flags);
        const blocks = [...document.querySelectorAll("p, li, div")].filter(
          (el) => re.test(el.textContent) && ![...el.children].some((c) => re.test(c.textContent)),
        );
        for (const el of blocks) el.style.visibility = "hidden";
        return blocks.length;
      },
      [hide.source, hide.flags],
    );
    if (!hidden) throw new Error(`${slug}: no se encontró el texto que hay que ocultar`);
  }
  let image = sharp(await page.screenshot());
  if (crop) image = image.extract(crop);
  const info = await image.resize(WIDTH).webp({ quality: 82, effort: 6 }).toFile(`${out}/${slug}.webp`);
  console.log(slug, `${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`);
  await context.close();
}
await browser.close();
for (const server of servers) server.close();
