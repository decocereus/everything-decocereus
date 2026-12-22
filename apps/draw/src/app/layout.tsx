import type { Metadata, Viewport } from "next";
import { THEME_COOKIE } from "@/lib/theme.ts";
import "./globals.css";

export const metadata: Metadata = {
  description: "Private whiteboard",
  title: "Draw",
};
export const viewport: Viewport = { initialScale: 1, width: "device-width" };

// Runs before the first paint, so pages can be static and still open in the
// chosen theme. Without a saved choice the CSS follows the OS setting.
// EXCALIDRAW_ASSET_PATH makes Excalidraw load its fonts from here, not a CDN.
const BOOT = `window.EXCALIDRAW_ASSET_PATH="/";
const t=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);
if(t)document.documentElement.dataset.theme=t[1];`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const originTrial = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN;
  return (
    // The boot script sets data-theme before React hydrates.
    <html lang="en" suppressHydrationWarning>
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
