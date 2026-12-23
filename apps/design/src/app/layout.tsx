import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type React from "react";
import "../../../../.agents/skills/decocereus-design/brand.css";
import "./globals.css";

const title = "decocereus design system";
const description =
  "The colors, type, parts and drawings behind every decocereus site and tool.";

export const viewport: Viewport = { themeColor: "#2344d5" };

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description,
  metadataBase: new URL("https://design.decocereus.com"),
  openGraph: { description, siteName: "decocereus", title, type: "website" },
  title,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={`${GeistSans.variable} ${GeistMono.variable}`} lang="en">
      <body>{children}</body>
    </html>
  );
}
