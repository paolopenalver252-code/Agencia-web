import type { Metadata, Viewport } from "next";
import { Anton, Google_Sans, Inter } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { Intro, INTRO_SCRIPT } from "@/components/layout/intro";
import { CookieConsent } from "@/components/layout/cookie-consent";
import { OG_BASE } from "@/lib/seo";
import { CONTACT, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Inter variable con el eje óptico (opsz): los titulares usan el corte «display», más cerrado.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// Anton: Enfoque y Servicios (secciones originales) y las cifras del método.
const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Google Sans: solo el titular del hero, por la captura definitiva del propietario.
const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  adjustFontFallback: false,
});

const title = "Potenaris · Diseño y desarrollo web y software para empresas";
const description =
  "Webs a medida para empresas y software propio, empezando por un CRM para empresas en acceso anticipado. Diseño, programación y propuesta por escrito.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s · Potenaris",
  },
  description,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { ...OG_BASE, title, description, url: "/" },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f7fc",
  colorScheme: "light",
};

// Datos estructurados: solo información real y verificable (sin dirección,
// reseñas ni valoraciones). Organization y no LocalBusiness: el estudio
// trabaja en remoto y no publica un local físico.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#estudio`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: CONTACT.email,
      description,
      areaServed: { "@type": "Country", name: "España" },
      knowsLanguage: "es",
      knowsAbout: ["Diseño web", "Desarrollo web", "Rediseño web", "Presencia en Google", "Reservas y formularios online", "Desarrollo de software", "CRM para empresas"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: CONTACT.email,
        telephone: `+${CONTACT.whatsappNumber}`,
        availableLanguage: "es",
        areaServed: "ES",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#web`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "es-ES",
      publisher: { "@id": `${SITE_URL}/#estudio` },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es-ES"
      // Sin esto, el scroll suave de globals.css también anima la vuelta arriba al
      // navegar y la página nueva se queda a mitad de camino (Next 16).
      data-scroll-behavior="smooth"
      // RevealObserver y el script de la intro añaden clases a <html>.
      suppressHydrationWarning
      className={`${inter.variable} ${anton.variable} ${googleSans.variable}`}
    >
      <head>
        {/* Decide la intro antes de pintar: sin parpadeo del hero */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <Intro />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <CookieConsent />
        <RevealObserver />
      </body>
    </html>
  );
}
