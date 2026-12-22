// Fotografía la pantalla del CRM (components/software/crm-screen.tsx) para usarla en los
// escenarios de estudio. Uso: node scripts/capture-crm.mjs <url del servidor>
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const page = await browser.newPage({ viewport: { width: 1040, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.goto(base + "/software/crm", { waitUntil: "networkidle" });
// Filas algo más altas: la pantalla del escenario es menos apaisada que la de la web
await page.addStyleTag({ content: "nextjs-portal{display:none!important} figure p.h-10{height:3.5rem!important} figure{font-size:.875rem} figure>div{border:0!important;border-radius:0!important}" });
const el = page.locator("figure > div").first();
await el.scrollIntoViewIfNeeded();
const box = await el.boundingBox();
const buf = await el.screenshot();
fs.mkdirSync("public/images/software", { recursive: true });
const m = await sharp(buf).metadata();
await sharp(buf).extract({ left: 2, top: 2, width: m.width - 4, height: m.height - 4 }).resize(2000).webp({ quality: 88 }).toFile("public/images/software/crm-pantalla.webp");
console.log(box, m.width, m.height);
await browser.close();
