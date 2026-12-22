/**
 * QA automatizado de potenaris.com.
 * Uso: node scripts/qa.mjs [baseUrl] [rutas]
 *   baseUrl: por defecto http://localhost:3000 · rutas: separadas por comas, para repasar solo algunas
 *
 * Comprueba, en cada ruta y en seis anchos de pantalla:
 *  - que no haya desbordamiento horizontal
 *  - que no haya errores de consola ni de página
 *  - que haya exactamente un <h1>
 *  - que no aparezcan precios ni importes (regla comercial: cero precios públicos)
 *  - que todos los enlaces internos respondan sin error
 */
import { chromium } from "playwright";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const ALL_ROUTES = ["/", "/servicios", "/software", "/software/crm", "/acceso", "/metodo", "/estudio", "/contacto", "/privacidad", "/terminos", "/no-existe"];
const ROUTES = process.argv[3] ? process.argv[3].split(",") : ALL_ROUTES;
const WIDTHS = [320, 375, 390, 768, 1024, 1440];
const PRICE_RE = /(\d[\d.,\s]*\s?(€|eur\b|euros?\b))|(€\s?\d)|(\/\s?mes\b)|(precio desde)|(\bdesde\s+\d+)/i;

// Si no están instalados los navegadores de Playwright, usa Edge (viene con Windows)
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const problems = [];
const links = new Set();

/** Rutas que se comprueban a la vez: más saturan un equipo normal. */
const PARALLEL = 4;
const queue = [...ROUTES];

async function checkRoute(route) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(BASE + route, { waitUntil: "networkidle" });
    const status = res?.status();
    if (route === "/no-existe" ? status !== 404 : status !== 200) problems.push(`${route} @${width}: estado HTTP ${status}`);

    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
    });
    await page.waitForTimeout(300);

    const info = await page.evaluate(() => {
      const doc = document.documentElement;
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.right > doc.clientWidth + 1 && getComputedStyle(el).position !== "fixed" && r.width > 0;
        })
        .filter((el) => !el.closest("[aria-hidden='true'], .overflow-hidden, [hidden]"))
        .slice(0, 3)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
      return {
        overflow: doc.scrollWidth - doc.clientWidth,
        wide,
        h1: document.querySelectorAll("h1").length,
        text: document.body.innerText,
        hrefs: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        unnamed: [...document.querySelectorAll("a, button")]
          // Los ocultos a la tecnología de apoyo (aria-hidden) no necesitan nombre;
          // el alt de una imagen sí cuenta como nombre.
          .filter((el) => !el.closest("[aria-hidden=true]"))
          .filter((el) => !(el.getAttribute("aria-label") || el.textContent?.trim() || el.querySelector("img[alt]:not([alt=''])")))
          .map((el) => el.outerHTML.slice(0, 80)),
      };
    });

    if (info.overflow > 0) problems.push(`${route} @${width}: desbordamiento horizontal de ${info.overflow}px ${info.wide.join(" | ")}`);
    if (info.h1 !== 1) problems.push(`${route} @${width}: ${info.h1} elementos h1`);
    if (PRICE_RE.test(info.text)) problems.push(`${route} @${width}: posible precio → "${info.text.match(PRICE_RE)[0]}"`);
    if (info.unnamed.length) problems.push(`${route} @${width}: enlaces/botones sin nombre accesible ${info.unnamed.join(" ")}`);
    // En la ruta inexistente, el propio 404 del documento es el comportamiento esperado.
    if (route === "/no-existe") errors.splice(0, errors.length, ...errors.filter((e) => !e.includes("404")));
    if (errors.length) problems.push(`${route} @${width}: errores de consola ${JSON.stringify(errors)}`);
    info.hrefs.forEach((h) => h && h.startsWith("/") && links.add(h.split("#")[0] || "/"));
    await ctx.close();
  }
}

await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (queue.length) await checkRoute(queue.shift());
  })
);
problems.sort();

for (const href of links) {
  const res = await fetch(BASE + href, { redirect: "manual" });
  if (res.status >= 400) problems.push(`Enlace interno roto: ${href} → ${res.status}`);
}
const redirect = await fetch(BASE + "/nosotros", { redirect: "manual" });
if (![301, 308].includes(redirect.status)) problems.push(`/nosotros no redirige de forma permanente (${redirect.status})`);

await browser.close();
console.log(`Rutas: ${ROUTES.length} · Anchos: ${WIDTHS.join(", ")} · Enlaces internos comprobados: ${links.size}`);
if (problems.length) {
  console.log(`\n${problems.length} problema(s):\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log("Sin problemas.");
}
