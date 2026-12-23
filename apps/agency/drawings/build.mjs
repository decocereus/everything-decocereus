// pnpm draw: writes the drawings the site uses. Edit the files in this folder, not the output.
import { writeFileSync } from "node:fs";
import { CAFE, MODEL } from "./cafe.mjs";
import { EXHIBITS, FIGURES } from "./exhibits.mjs";
import { PAST } from "./past.mjs";

const src = new URL("../src/", import.meta.url);
const drawings = { "cafe-model": CAFE, ...EXHIBITS, ...PAST };
for (const [name, svg] of Object.entries(drawings)) {
  writeFileSync(new URL(`assets/${name}.svg`, src), `${svg}\n`);
}
writeFileSync(
  new URL("components/model.json", src),
  `${JSON.stringify({ ...MODEL, ...FIGURES }, null, 2)}\n`
);
