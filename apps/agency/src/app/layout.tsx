import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type React from "react";
import { RootOutreachTracker } from "@/components/root-outreach-tracker.tsx";
import { SITE } from "@/lib/site.ts";
import "../../../../.agents/skills/decocereus-design/brand.css";
import "./globals.css";
import "@/components/gestures.css";
import "@/components/cafe.css";
import "@/components/hero.css";
import "@/components/sections.css";

export const viewport: Viewport = { themeColor: "#2344d5" };

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  openGraph: {
    description: SITE.shareDescription,
    siteName: SITE.name,
    title: SITE.shareTitle,
    type: "website",
    url: SITE.url,
  },
  title: SITE.title,
  twitter: {
    card: "summary_large_image",
    creator: SITE.x.handle,
    description: SITE.shareDescription,
    site: SITE.x.handle,
    title: SITE.shareTitle,
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={`${GeistSans.variable} ${GeistMono.variable}`} lang="en">
      <body>
        {children}
        <RootOutreachTracker />
      </body>
    </html>
  );
}
