import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Firm } from "./firms.ts";
import { fit } from "./playback.ts";

const EARLIER = />\s*%EARLIER%\s*</;
const BOARD = />\s*%BOARD%\s*</;
// The SVG files are formatted for reading. Trim the space around every tag and text run.
const GAPS = />\s*([^<]*?)\s*</g;
const SECTIONS = /<!--(?:backdrop|exterior|callers)-->/;

function read(name: string) {
  return readFileSync(
    join(process.cwd(), "src/app/(dispatch)/scene", `${name}.svg`),
    "utf8"
  );
}

function entities(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

export function boardName(firm: Firm) {
  return firm.boardTitle === "Dispatch board"
    ? firm.boardTitle
    : firm.boardTitle.replace(" board", "");
}

/** The static drawing for one firm: shared street and office, plus its own backdrop, building and callers. Runs at build time. */
export function sceneArt(firm: Firm) {
  const [, backdrop, exterior, callers] = read(firm.id).split(SECTIONS);
  const [earlier] = firm.earlier;
  const squeeze = fit(earlier, 18, 150);
  return read("base")
    .replace("<!--backdrop-->", backdrop)
    .replace("<!--exterior-->", exterior)
    .replace("<!--callers-->", callers)
    .replace(
      "%LOGO%",
      `<image href="${firm.logo}" x="182" y="43" width="121" height="49"/>`
    )
    .replace(BOARD, `>${entities(boardName(firm))}<`)
    .replace(
      EARLIER,
      `${squeeze ? ` textLength="${squeeze}" lengthAdjust="spacingAndGlyphs"` : ""}>${entities(earlier)}<`
    )
    .replaceAll(GAPS, ">$1<")
    .trim();
}
