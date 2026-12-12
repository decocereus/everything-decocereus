import { readFileSync } from "node:fs";
import { join } from "node:path";

const svgIndentation = /\n[ \t]*/g;

type Drawing =
  | "cafe"
  | "owner"
  | "leo"
  | "sarah"
  | "creator"
  | "artist"
  | "consultant"
  | "cup"
  | "portfolio"
  | "github"
  | "linkedin"
  | "x";

/** Keep the SVG groups in the document for CSS animation without hydrating individual paths. */
export function Artwork({ name }: Readonly<{ name: Drawing }>) {
  const svg = readFileSync(
    join(process.cwd(), "src/assets", `${name}.svg`),
    "utf8"
  ).replace(svgIndentation, " ");
  return (
    <span
      className="artwork"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Only bundled, hand-authored SVGs selected in server components.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
