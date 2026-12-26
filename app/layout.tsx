import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { openGraph, SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  keywords: SITE_KEYWORDS,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: "/images/logo.png", apple: "/images/logo.png" },
  openGraph,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#EEF1EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
