import type { NextConfig } from "next";

const config: NextConfig = {
  headers: () =>
    Promise.resolve([
      {
        headers: [
          {
            key: "cache-control",
            value: "public, max-age=31536000, immutable",
          },
        ],
        source: "/fonts/:path*",
      },
    ]),
  serverExternalPackages: ["@sparticuz/chromium-min", "puppeteer-core"],
};

export default config;
