import type { Metadata } from "next";
import localFont from "next/font/local";
import { LanguageProvider } from "@/context/LanguageContext";
import { getLang } from "@/lib/i18n-server";
import "./globals.css";

/**
 * Font files are stored in the repository. They used to be fetched from Google
 * during the build, which sometimes failed with "Cannot read properties of null
 * (reading '1')" when Google returned a font URL without a file extension.
 * Self-hosting removes that network call, so the build is the same every time.
 */
const editorial = localFont({
  src: "./fonts/dm-serif-display-latin.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-editorial",
  display: "swap",
});

// Manrope and Caveat are variable fonts: one file covers every weight below.
const sans = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
});

const hand = localFont({
  src: "./fonts/caveat-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://djerbastays.com"),
  title: {
    default: "Djerba Stays - Find your place in the sun",
    template: "%s | Djerba Stays",
  },
  description: "Premium villas, houses and traditional stays in Djerba, Tunisia.",
  openGraph: {
    title: "Djerba Stays",
    description: "Premium villas, houses and traditional stays in Djerba, Tunisia.",
    url: "https://djerbastays.com",
    siteName: "Djerba Stays",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/logo.png",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang();

  return (
    <html
      lang={lang}
      className={editorial.variable + " " + sans.variable + " " + hand.variable}
      suppressHydrationWarning
    >
      <body className="font-sans">
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
