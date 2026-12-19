import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { measurementIdFrom, shouldLoadAnalytics } from "@/lib/analytics";
import { ListeningPlayer } from "@/components/listening/ListeningPlayer";
import { listening, playlistIdFrom } from "@/content/listening";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

// The player sits in the root layout so it survives navigation between pages.
const playlistId = playlistIdFrom(listening.playlistUrl);
// Analytics stays off unless a GA4 measurement ID is set (docs/analytics/ga4.md).
const gaId = measurementIdFrom(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        {playlistId ? <ListeningPlayer playlistId={playlistId} playlistName={listening.playlistName} /> : null}
        {shouldLoadAnalytics(gaId) ? <GoogleAnalytics id={gaId} /> : null}
      </body>
    </html>
  );
}
