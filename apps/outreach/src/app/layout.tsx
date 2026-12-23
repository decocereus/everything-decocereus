import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type React from "react";
import "./globals.css";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "Outreach · decocereus",
};

export const viewport: Viewport = {
  colorScheme: "light",
  interactiveWidget: "resizes-content",
  themeColor: "#fffdf6",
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
