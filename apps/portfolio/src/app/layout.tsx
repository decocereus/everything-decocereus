import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type React from "react";
import { SITE } from "@/lib/site.ts";
import { THEME_BOOT } from "@/lib/theme.ts";
import "./globals.css";
import "../../../../.agents/skills/decocereus-design/brand.css";
import "../../../../.agents/skills/decocereus-design/brand-dark.css";

export const viewport: Viewport = {
  initialScale: 1,
  themeColor: "#2344d5",
  width: "device-width",
};

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  category: "technology",
  creator: SITE.name,
  description: SITE.description,
  icons: {
    apple: [
      {
        sizes: "180x180",
        type: "image/png",
        url: "/apple-touch-icon.png",
      },
    ],
    icon: [
      {
        sizes: "any",
        type: "image/x-icon",
        url: "/favicon.ico",
      },
      {
        sizes: "any",
        type: "image/svg+xml",
        url: "/logo.svg",
      },
    ],
    shortcut: "/favicon.ico",
  },
  metadataBase: new URL(SITE.url),
  openGraph: {
    description: SITE.description,
    images: [
      {
        alt: "Amartya Singh at his desk with a record player, a guitar, and a cat asleep on a small machine.",
        height: 630,
        url: "/opengraph-image.png",
        width: 1200,
      },
    ],
    locale: "en_US",
    siteName: SITE.name,
    title: SITE.title,
    type: "website",
    url: "/",
  },
  publisher: SITE.name,
  robots: {
    follow: true,
    googleBot: {
      follow: true,
      index: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
    index: true,
  },
  title: SITE.title,
  twitter: {
    card: "summary_large_image",
    creator: "@decocereus",
    description: SITE.description,
    images: [
      {
        alt: "Amartya Singh at his desk with a record player, a guitar, and a cat asleep on a small machine.",
        height: 630,
        url: "/twitter-image.png",
        width: 1200,
      },
    ],
    title: SITE.title,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The boot script sets data-theme before React hydrates.
    <html
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline script, no user input; it must run before the first paint
          dangerouslySetInnerHTML={{ __html: THEME_BOOT }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
