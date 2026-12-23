import { readFileSync } from "node:fs";
import { join } from "node:path";

const svgIndentation = /\n[ \t]*/g;

type Drawing =
  | "board"
  | "by-hand"
  | "cafe-model"
  | "consultant"
  | "cup"
  | "github"
  | "in-software"
  | "linkedin"
  | "past-bell"
  | "past-stopwatch"
  | "past-suitcase"
  | "past-typewriter"
  | "portfolio"
  | "repair"
  | "ruler"
  | "x";

function read(name: Drawing) {
  return readFileSync(
    join(process.cwd(), "src/assets", `${name}.svg`),
    "utf8"
  ).replace(svgIndentation, " ");
}

/** For a second copy of a drawing on the page, where inline IDs would clash. */
export const drawingUrl = (name: Drawing) =>
  `data:image/svg+xml;base64,${Buffer.from(read(name)).toString("base64")}`;

/** Keep the SVG groups in the document for CSS animation without hydrating individual paths. */
export function Artwork({ name }: Readonly<{ name: Drawing }>) {
  return (
    <span
      className="artwork"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Only bundled, hand-authored SVGs selected in server components.
      dangerouslySetInnerHTML={{ __html: read(name) }}
    />
  );
}
