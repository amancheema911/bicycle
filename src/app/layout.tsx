import type { Metadata } from "next";
import { Anton, Bebas_Neue, Inter, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { siteConfig } from "@/config/site-config";
import "./globals.css";

const bebas_neue = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "VIXEN — Engineering the Art of Motion",
    template: "%s · VIXEN",
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "VIXEN — Engineering the Art of Motion",
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: "VIXEN",
    type: "website",
    images: [
      {
        url: "/assets/images/og-vixen.webp",
        width: 1200,
        height: 630,
        alt: "VIXEN premium road bicycle in a red studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VIXEN — Engineering the Art of Motion",
    description: siteConfig.description,
    images: ["/assets/images/og-vixen.webp"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bebas_neue.variable} ${anton.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
