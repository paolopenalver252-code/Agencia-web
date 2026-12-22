import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

/** Imagen con marco: sube al entrar en pantalla y la fotografía se asienta dentro. */
export function RevealImage({
  src,
  alt,
  sizes,
  className,
  position,
  delay,
  eager = false,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  /** Proporción y anchura del marco. */
  className?: string;
  position?: string;
  delay?: number;
  /** Se ve nada más entrar (primer pantallazo): se carga con prioridad. */
  eager?: boolean;
}) {
  return (
    <div
      data-reveal="image"
      className={cn("bg-mist", className)}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      <div className="image-inner h-full w-full">
        <Image
          src={src}
          alt={alt}
          {...(eager ? { loading: "eager", fetchPriority: "high" } : {})}
          sizes={sizes}
          className="zoom h-full w-full object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    </div>
  );
}
