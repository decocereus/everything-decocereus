// node kit/example.mjs out.svg  A pile of paperwork and the machine that takes it over.
import { writeFileSync } from "node:fs";
import { figure, machine, papers, plinth } from "./model.mjs";

const W = 430;
const D = 190;
// Paint from back to front and from left to right.
const body = [
  plinth({ d: D, w: W }),
  papers({ count: 10, x: 44, y: 44 }),
  machine({ x: 238, y: 36 }),
].join("");

writeFileSync(
  process.argv[2] ?? "example.svg",
  figure({
    body,
    bounds: [
      [0, 0, 200],
      [0, D, -44],
      [W, 0, 0],
      [W, D, -44],
    ],
    label: "A pile of paperwork beside the small machine that takes it over.",
  })
);
