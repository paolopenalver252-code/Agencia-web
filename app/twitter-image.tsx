import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Potenaris — Tu empresa, a la altura de lo que ofrece. Diseño y desarrollo web para empresas.";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const { element, fonts } = await renderOgImage();
  return new ImageResponse(element, { ...size, fonts });
}
