import type { Metadata } from "next";
import { Montserrat, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { ConditionalHeader } from "@/components/ConditionalHeader";
import { ConditionalFooter } from "@/components/ConditionalFooter";
import { Footer } from "@/components/Footer";
import { site } from "@/lib/site";

/** Matches the logo lockup: bold geometric sans (Montserrat until official font files are supplied). */
const banDisplay = Montserrat({
  subsets: ["latin"],
  variable: "--font-ban-display",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const banMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ban-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}`,
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
    locale: "en_NA",
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="ban"
      className={`${banDisplay.variable} ${banMono.variable}`}
    >
      <head>
        {/* Hero backgrounds are hotlinked from Unsplash; warm the connection early. */}
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-screen bg-base-100 font-display text-base-content antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:btn focus:btn-primary focus:btn-sm"
        >
          Skip to content
        </a>
        <ConditionalHeader />
        <main id="main">{children}</main>
        <ConditionalFooter>
          <Footer />
        </ConditionalFooter>
        <Analytics />
      </body>
    </html>
  );
}
