import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL } from "@/lib/constants";
import { FIRST_PAINT_SCRIPT } from "@/lib/firstPaint";
import "./globals.css";

// Unbounded, cut down to the characters a keyboard has (25 KB for every weight).
// To add others, regenerate it with fontTools' pyftsubset from the latin file in
// @fontsource-variable/unbounded. License: OFL (./fonts/Unbounded-OFL.txt).
const unbounded = localFont({
  variable: "--font-unbounded",
  src: "./fonts/Unbounded.subset.woff2",
  weight: "200 900",
  display: "swap",
});

const TITLE = "radiusgame — guess the radius";
const DESCRIPTION =
  "A daily browser puzzle: guess a circle's radius in up to 4 tries, build a streak, and come back tomorrow for a new one.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "radius guessing game",
    "daily puzzle game",
    "geometry game",
    "size estimation game",
    "angle.wtf",
    "wordle for shapes",
  ],
  applicationName: "radiusgame",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "radiusgame",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "radiusgame",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "Game",
  genre: "Puzzle",
  operatingSystem: "Any",
  isAccessibleForFree: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html
      lang="en"
      className={`${unbounded.variable} antialiased`}
      // The script below sets the colours on this element before React wakes up.
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {gaMeasurementId && <GoogleAnalytics gaId={gaMeasurementId} />}
      </body>
    </html>
  );
}
