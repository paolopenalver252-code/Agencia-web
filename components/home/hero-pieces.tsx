import Image, { type StaticImageData } from "next/image";
import LIST from "@/lib/hero-pieces.json";
import sombra from "@/public/images/hero/piezas/sombra.webp";
import p1 from "@/public/images/hero/piezas/pieza-1.webp";
import p2 from "@/public/images/hero/piezas/pieza-2.webp";
import p3 from "@/public/images/hero/piezas/pieza-3.webp";
import p4 from "@/public/images/hero/piezas/pieza-4.webp";
import p5 from "@/public/images/hero/piezas/pieza-5.webp";
import p6 from "@/public/images/hero/piezas/pieza-6.webp";

const IMAGES: Record<string, StaticImageData> = { sombra, "pieza-1": p1, "pieza-2": p2, "pieza-3": p3, "pieza-4": p4, "pieza-5": p5, "pieza-6": p6 };

/**
 * El objeto del hero en teléfono: las mismas piezas del 3D, ya renderizadas y con
 * transparencia (scripts/render-hero-pieces.mjs), compuestas en CSS. Flotan, llegan
 * separadas con la intro y se abren al bajar, sin Three.js, sin worker y sin JS.
 */
export function HeroPieces() {
  return (
    <div aria-hidden className="hero-pieces md:hidden">
      <div className="hero-frame">
        {LIST.map((p, i) => {
          const image = IMAGES[p.name];
          // Hacia dónde se separa, en % de la propia pieza: así lo anima el navegador sin recalcular medidas
          const x = `${((p.move[0] / p.width) * 60).toFixed(1)}%`;
          const y = `${((p.move[1] / ((p.width * image.height) / image.width)) * 60).toFixed(1)}%`;
          return (
            <div
              key={p.name}
              className="hero-piece"
              style={{ left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, "--x": x, "--y": y, "--i": i } as React.CSSProperties}
            >
              <Image src={image} alt="" sizes={`${Math.ceil(p.width * 0.92)}vw`} className={i ? "hero-float" : undefined} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
