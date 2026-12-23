import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import { THEME_COOKIE } from "@/lib/theme.ts";
import "../../../../.agents/skills/decocereus-design/brand.css";
import "../../../../.agents/skills/decocereus-design/brand-dark.css";
import "./globals.css";

export const metadata: Metadata = {
  description: "Private whiteboard",
  title: "Draw",
};
export const viewport: Viewport = { initialScale: 1, width: "device-width" };

// Runs before the first paint, so pages can be static and still open in the
// chosen theme. Without a saved choice they follow the OS setting, live.
// EXCALIDRAW_ASSET_PATH makes Excalidraw load its fonts from here, not a CDN.
const BOOT = `window.EXCALIDRAW_ASSET_PATH="/";
(()=>{const dark=matchMedia("(prefers-color-scheme: dark)");
const paint=()=>{const saved=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);
document.documentElement.dataset.theme=saved?saved[1]:dark.matches?"dark":"light"};
paint();dark.addEventListener("change",paint)})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const originTrial = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN;
  return (
    // The boot script sets data-theme before React hydrates.
    <html
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        {originTrial ? (
          <meta content={originTrial} httpEquiv="origin-trial" />
        ) : null}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline script, no user input; it must run before the first paint
          dangerouslySetInnerHTML={{ __html: BOOT }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
