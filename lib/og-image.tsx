import MARK from "@/lib/brand-mark.json";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

const HEADLINE = "Tu empresa, a la altura de lo que ofrece.";
const SUB = "Diseño y desarrollo web para empresas".toUpperCase();
const FOOT = "Propuesta por escrito · Diseño a medida · Trato directo";

/**
 * Descarga en tiempo de build solo los glifos necesarios de Google Fonts
 * (TTF, que es lo que admite Satori). Si la red falla, la imagen se genera
 * igualmente con la fuente por defecto: el build nunca se rompe por esto.
 */
async function loadGoogleFont(family: string, axes: string, text: string) {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:${axes}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const res = await fetch(src, { signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function renderOgImage() {
  const [semibold, medium] = await Promise.all([
    loadGoogleFont("Inter", "wght@600", "Potenaris" + HEADLINE),
    loadGoogleFont("Inter", "wght@500", SUB + FOOT + "potenaris.com"),
  ]);

  const fonts = [
    ...(semibold ? [{ name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const }] : []),
    ...(medium ? [{ name: "Inter", data: medium, weight: 500 as const, style: "normal" as const }] : []),
  ];

  const element = (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#f7f8fa",
        color: "#111827",
        fontFamily: fonts.length ? "Inter" : undefined,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Símbolo (lib/brand-mark.json) con sus colores */}
        <svg width={Math.round((42 * MARK.width) / MARK.height)} height="42" viewBox={`0 0 ${MARK.width} ${MARK.height}`} fill="none">
          <defs>
            <linearGradient id="og-fade" gradientUnits="userSpaceOnUse" x1={MARK.lipFade[0]} x2={MARK.lipFade[1]} y1="0" y2="0">
              <stop offset="0" stopColor={MARK.colors.top} stopOpacity="0" />
              <stop offset="1" stopColor={MARK.colors.top} />
            </linearGradient>
          </defs>
          <path fill={MARK.colors.bottom} d={MARK.navy} />
          <path fill="url(#og-fade)" d={MARK.lip} />
          <path fill={MARK.colors.top} d={MARK.black} />
        </svg>
        <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: -1.2 }}>Potenaris</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 500, color: "#173d63", letterSpacing: 2.4 }}>
          {SUB}
        </div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 600, lineHeight: 1.04, letterSpacing: -3.4, maxWidth: 940 }}>
          {HEADLINE}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "2px solid #e7edf3",
          paddingTop: 24,
          fontSize: 22,
          fontWeight: 500,
          color: "#545e6c",
        }}
      >
        <span>{FOOT}</span>
        <span style={{ color: "#173d63" }}>potenaris.com</span>
      </div>
    </div>
  );

  return { element, fonts };
}
