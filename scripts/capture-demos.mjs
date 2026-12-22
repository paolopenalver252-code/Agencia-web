// Capturas de los trabajos (lib/content/demos.ts) para la web.
// Uso: node scripts/capture-demos.mjs [slug ...]
//
// Van a public/images/proyectos/<slug>-{escritorio,detalle,movil}.webp. Las de escritorio
// y móvil son también las pantallas de los escenarios: tras regenerarlas, ejecutar
// node scripts/render-scenes.mjs. Ninguna captura debe mostrar precios ni «gratis».
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const local = (folder) => new URL(`../../${folder}/index.html`, import.meta.url).href;

/** `detail`: titular de la sección que se fotografía como detalle. `hide`: lo que lleva un precio. */
const DEMOS = [
  { slug: "sensauto-motor", url: local("sensauto motor"), detail: "¿Buscas tu próximo coche?", top: 210 },
  { slug: "atom-sport", url: "https://atomsport.vercel.app/", price: /DESDE[\s\S]*€/i, crop: { left: 0, top: 45, width: 1366, height: 854 }, detail: "Cinco formas", top: 170 },
  { slug: "pisos-y-casas", url: local("inmobiliaria pisosycasas"), hide: ".hero__caption", detail: "Todo en una sola oficina", top: 190 },
  { slug: "amar-estudio-pilates", url: local("Amar studio pilates"), detail: "Entrenar.", top: 260 },
];

const only = process.argv.slice(2);
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
await captureCases();
await browser.close();

async function open({ slug, url, hide, price }, options) {
  const context = await browser.newContext({ locale: "es-ES", ...options });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(5500);
  if (hide) await page.$$eval(hide, (els) => els.forEach((el) => (el.style.visibility = "hidden")));
  // Franja del hero con la tarifa (solo se ve en escritorio)
  if (price && options.viewport.width > 1000) {
    const hidden = await page.evaluate(([source, flags]) => {
      const re = new RegExp(source, flags);
      const el = [...document.querySelectorAll("ul, dl, div")].filter((e) => re.test(e.textContent) && e.getBoundingClientRect().top > 700).at(0);
      if (el) el.style.visibility = "hidden";
      return Boolean(el);
    }, [price.source, price.flags]);
    if (!hidden) throw new Error(`${slug}: no se encontró el bloque con la tarifa`);
  }
  return page;
}

async function captureCases() {
  const out = "public/images/proyectos";
  await mkdir(out, { recursive: true });
  const save = async (image, name, width) => {
    const info = await image.resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(`${out}/${name}.webp`);
    console.log(name, `${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`);
  };
  await Promise.all(
    DEMOS.filter((d) => !only.length || only.includes(d.slug)).map(async (demo) => {
      const scale = 1.5;
      const page = await open(demo, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: scale });
      let shot = sharp(await page.screenshot());
      if (demo.crop) shot = shot.extract(Object.fromEntries(Object.entries(demo.crop).map(([k, v]) => [k, Math.round(v * scale)])));
      await save(shot, `${demo.slug}-escritorio`, 2000);

      for (const [name, text, top] of [["detalle", demo.detail, demo.top]]) {
        const title = page.getByText(text, { exact: false }).filter({ visible: true }).first();
        await title.evaluate((el, y) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - y, behavior: "instant" }), top);
        await page.waitForTimeout(2600);
        await save(sharp(await page.screenshot()), `${demo.slug}-${name}`, 1600);
      }

      const phone = await open(demo, { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await save(sharp(await phone.screenshot()), `${demo.slug}-movil`, 780);
    }),
  );
}
