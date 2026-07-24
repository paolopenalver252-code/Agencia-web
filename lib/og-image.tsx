import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export async function renderOgImage() {
  const logoData = await readFile(join(process.cwd(), "public", "logo.png"), "base64");
  const logoSrc = `data:image/png;base64,${logoData}`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        background: "#05070b",
        backgroundImage:
          "radial-gradient(circle at 50% 32%, rgba(18,58,90,0.55) 0%, rgba(5,7,11,0) 60%)",
      }}
    >
      <div
        style={{
          display: "flex",
          borderRadius: 28,
          background: "#ffffff",
          padding: 22,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={132} height={132} alt="" />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 600,
            letterSpacing: -1,
            color: "#f4f6fa",
          }}
        >
          POTENARIS
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: "#7ee3e8",
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          AI Growth Systems
        </div>
      </div>
      <div
        style={{
          display: "flex",
          maxWidth: 820,
          textAlign: "center",
          fontSize: 28,
          lineHeight: 1.5,
          color: "#a7b0c3",
        }}
      >
        Sistemas de crecimiento para clínicas y centros de bienestar
      </div>
    </div>
  );
}
