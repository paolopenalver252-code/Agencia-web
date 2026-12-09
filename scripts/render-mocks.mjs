// Fotografía las maquetas de proyecto (HTML/CSS) a imágenes WebP con
// transparencia, a doble densidad. Las páginas muestran la imagen en lugar
// del HTML: mucho menos DOM que hidratar y pintar.
//
// Uso (con `npm run dev` en marcha): node scripts/render-mocks.mjs [http://localhost:3000]
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://localhost:3000";
const out = "public/images/proyectos";
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
await page.goto(`${base}/maquetas`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
// Sin cabecera ni pie: solo las maquetas
await page.addStyleTag({ content: "header, footer, nextjs-portal { display: none !important; } html, body { background: transparent !important; }" });

const ids = await page.$$eval("[id^=mock-]", (els) => els.map((e) => e.id));
for (const id of ids) {
  const slug = id.replace("mock-", "");
  const png = await page.locator(`#${id} figure`).screenshot({ omitBackground: true, animations: "disabled" });
  const info = await sharp(png).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(`${out}/${slug}.webp`);
  console.log(slug, `${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
await browser.close();
