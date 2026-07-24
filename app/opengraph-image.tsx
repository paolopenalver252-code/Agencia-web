import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "POTENARIS — AI Growth Systems";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(await renderOgImage(), { ...size });
}
