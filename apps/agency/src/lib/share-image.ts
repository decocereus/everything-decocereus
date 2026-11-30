import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Shared by the link-preview images. Both are 1200x630, the size every platform accepts. */
export const SHARE_SIZE = { height: 630, width: 1200 };

export const SHARE_COLORS = {
  accent: "#e8590c",
  ink: "#0b0b0c",
  paper: "#fbfbf9",
  soft: "#4a4a50",
} as const;

const FONTS = join(process.cwd(), "node_modules/geist/dist/fonts");

/** The Geist font for next/og and the clock drawing as a data URL. The clock PNG is 1040x807. */
export async function loadShareAssets() {
  const [sans, clock] = await Promise.all([
    readFile(join(FONTS, "geist-sans/Geist-Medium.ttf")),
    readFile(join(process.cwd(), "src/assets/clock.png")),
  ]);
  return {
    clock: `data:image/png;base64,${clock.toString("base64")}`,
    fonts: [
      {
        data: sans,
        name: "Geist",
        style: "normal" as const,
        weight: 500 as const,
      },
    ],
  };
}
