import type { Metadata, Viewport } from "next";
import { Caveat, Newsreader, Sofia_Sans, Sofia_Sans_Semi_Condensed } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/content/site";
import "./globals.css";

const sofia = Sofia_Sans({ variable: "--font-sofia", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
const index = Sofia_Sans_Semi_Condensed({ variable: "--font-index", subsets: ["latin"] });
// The handwriting on the mentor prints.
const hand = Caveat({ variable: "--font-hand", subsets: ["latin", "latin-ext"] });

// Link previews need an address that resolves, and causephilippines.org does not yet (README, Outstanding confirmations).
const siteUrl = process.env.VERCEL ? "https://cause-website-three.vercel.app" : (process.env.SITE_URL ?? "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s, ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description, locale: "en_PH" },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#4a2d17",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sofia.variable} ${newsreader.variable} ${index.variable} ${hand.variable} antialiased`}>
      <body className="min-h-screen font-sans text-[1.0625rem] leading-normal">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-(--sun) focus:px-5 focus:py-3 focus:font-semibold focus:text-(--navy)"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
