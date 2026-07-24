import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CursorGlow } from "@/components/effects/cursor-glow";
import { Atmosphere } from "@/components/effects/atmosphere";
import { ScrollProvider } from "@/components/core/scroll-provider";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
});

const title =
  "POTENARIS — Sistemas de Crecimiento para Clínicas y Centros de Bienestar";
const description =
  "POTENARIS ayuda a clínicas y centros de bienestar a generar más reservas y pacientes con presencia digital, sin depender del boca a boca. Auditoría gratuita.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s — POTENARIS",
  },
  description,
  keywords: [
    "marketing para clínicas",
    "sistema de reservas automatizado",
    "presencia digital centros de bienestar",
    "SEO local clínicas",
    "growth systems salud",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description:
      "Más visibilidad local. Más reservas online. Menos dependencia del boca a boca.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-void">
        <ScrollProvider>
          <Atmosphere />
          <CursorGlow />
          <Navbar />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer />
        </ScrollProvider>
      </body>
    </html>
  );
}
