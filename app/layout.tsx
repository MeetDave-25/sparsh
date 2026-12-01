import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { getSiteTheme } from "@/lib/siteTheme";
import { getSiteSettings } from "@/lib/siteContent";
import { SiteProvider } from "@/components/layout/SiteProvider";
import { hasDerivedPalette, themeMode, themeStyle } from "@/lib/themes";
import { Anton, Cormorant_Garamond, Italianno, Jost, Mrs_Saint_Delafield } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const italianno = Italianno({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-italianno",
  display: "swap",
});

// Signature script closest to the hand-drawn SpArsh logo.
const signature = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
});

// The heavy condensed face used for the giant words on the maker panels.
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/motion/SmoothScroll";
import SeasonalDecor from "@/components/seasonal/SeasonalDecor";
import ChatWidget from "@/components/chatbot/ChatWidget";

/** Mobile browser chrome (iOS Safari's top bar, Android's address bar) takes the theme's colour. */
export async function generateViewport(): Promise<Viewport> {
  const theme = await getSiteTheme();
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: theme.colors.background,
  };
}

export const metadata: Metadata = {
  title: {
    default: "Sparsh Divine Art Studio — Handmade Candles, Resin Art & Jewellery",
    template: "%s | Sparsh Divine Art Studio",
  },
  description:
    "Discover handcrafted candles, resin art, jewellery, stationery & custom gift hampers made with love in India. Custom orders welcome — reach us on WhatsApp or email.",
  keywords: [
    "handmade candles India",
    "soy candles",
    "resin art",
    "handmade jewellery India",
    "custom gift hampers",
    "personalized gifts India",
    "Sparsh Divine Art Studio",
  ],
  authors: [{ name: "Sparsh Divine Art Studio" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sparshdivineartstudio.com",
    siteName: "Sparsh Divine Art Studio",
    title: "Sparsh Divine Art Studio — Handmade with Love",
    description:
      "Handcrafted candles, resin art, jewellery & custom gifts. Made with love in India. Custom orders available.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sparsh Divine Art Studio",
    description: "Handmade candles, resin art, jewellery & custom gifts from India.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, site] = await Promise.all([getSiteTheme(), getSiteSettings()]);

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${italianno.variable} ${jost.variable} ${signature.variable} ${anton.variable}`}
      data-mode={themeMode(theme)}
      data-season={theme.season}
      data-palette={hasDerivedPalette(theme) ? '' : undefined}
      style={themeStyle(theme) as CSSProperties}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <ThemeProvider theme={theme}>
          <SiteProvider settings={site}>
            <SmoothScroll />
            {site.features.seasonalDecor && <SeasonalDecor season={theme.season} decor={theme.decor} />}
            <Navbar />
            <main id="main-content">
              {children}
            </main>
            <Footer />
            <ChatWidget enabled={site.features.chatbot} />
          </SiteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
