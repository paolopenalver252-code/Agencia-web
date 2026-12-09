// Genera la textura que rellena las letras del titular del hero
// (public/images/hero-textura.webp): superficie obsidiana que pasa a azul
// profundo hacia abajo, haces de luz azul con reflejos fríos, una retícula
// digital muy tenue y grano fino. Sin fotografías ni recursos externos.
//
// Las letras van sobre fondo blanco: la textura es oscura en todo su recorrido
// (los reflejos no pasan de un azul medio) para que se lean siempre.
//
// Uso: node scripts/render-heading-texture.mjs
import { chromium } from "playwright";
import sharp from "sharp";

const W = 1800;
const H = 900;

const html = `<!doctype html><html><head><style>
  html, body { margin: 0; background: #0b0f14; }
  .t { position: relative; width: ${W}px; height: ${H}px; overflow: hidden;
       background: linear-gradient(180deg, #0b0f14 0%, #0d1824 38%, #123a5a 78%, #1a4f7d 100%); }
  .t > * { position: absolute; inset: 0; }
  /* Haces de luz diagonales, difuminados */
  .beam { filter: blur(38px); mix-blend-mode: screen; }
  .b1 { background: linear-gradient(112deg, transparent 22%, rgb(64 124 196 / 0.55) 31%, transparent 40%); }
  .b2 { background: linear-gradient(104deg, transparent 52%, rgb(46 98 168 / 0.5) 60%, transparent 68%); }
  .b3 { background: linear-gradient(118deg, transparent 72%, rgb(80 140 210 / 0.4) 78%, transparent 86%); }
  /* Reflejos: líneas finas de luz fría */
  .glint { filter: blur(1.2px); mix-blend-mode: screen; opacity: 0.55;
    background:
      linear-gradient(112deg, transparent 30.6%, rgb(150 190 240 / 0.7) 30.9%, transparent 31.2%),
      linear-gradient(104deg, transparent 59.8%, rgb(130 175 235 / 0.55) 60.05%, transparent 60.3%); }
  /* Brillo radial bajo, de donde sale la luz */
  .glow { background: radial-gradient(ellipse 60% 55% at 62% 92%, rgb(44 104 178 / 0.55), transparent 70%); mix-blend-mode: screen; }
  /* Retícula digital muy tenue */
  .grid { opacity: 0.09;
    background-image:
      linear-gradient(rgb(170 200 240 / 1) 1px, transparent 1px),
      linear-gradient(90deg, rgb(170 200 240 / 1) 1px, transparent 1px);
    background-size: 36px 36px;
    -webkit-mask-image: radial-gradient(ellipse 70% 80% at 55% 60%, #000, transparent 75%); }
  /* Viñeta para dar profundidad */
  .vig { background: radial-gradient(ellipse 85% 90% at 50% 50%, transparent 55%, rgb(5 8 12 / 0.65)); }
  svg { width: 100%; height: 100%; mix-blend-mode: overlay; opacity: 0.35; }
</style></head><body><div class="t">
  <div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>
  <div class="glow"></div><div class="glint"></div><div class="grid"></div><div class="vig"></div>
  <svg xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(html);
const png = await page.locator(".t").screenshot();
await browser.close();
const info = await sharp(png).webp({ quality: 80, effort: 6 }).toFile("public/images/hero-textura.webp");
const { channels } = await sharp(png).stats();
console.log(`${info.width}×${info.height}`, `${Math.round(info.size / 1024)} KB`, "· máx. RGB", channels.slice(0, 3).map((c) => c.max).join("/"));
