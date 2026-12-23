// pnpm draw: the machine at a whiteboard, for the sign-in, empty and error screens.
import { writeFileSync } from "node:fs";
import {
  BLUE,
  box,
  CREAM,
  face,
  figure,
  INK,
  machine,
  ORANGE,
  onTop,
  plinth,
  SKY,
  WHITE,
} from "../../../.agents/skills/decocereus-design/kit/model.mjs";

const W = 470;
const D = 190;
const BOARD = { d: 12, h: 226, w: 300, x: 26, y: 40, z: 34 };

const leg = (x) =>
  box({ d: 20, h: 40, material: "navy", plain: true, r: 3, w: 16, x, y: 36 });
// A small flow: a box, an arrow, a circle, and a loop still being drawn.
const sketch = `<g transform="translate(${BOARD.x} ${-BOARD.z})"><rect x="12" y="-214" width="276" height="202" rx="5" fill="${WHITE}" stroke-width="2.6"/><rect x="34" y="-188" width="84" height="56" rx="9" fill="${SKY}"/><path d="M50-166h50M50-153h30" stroke-width="3"/><path d="M126-160h42m-13-11 13 11-13 11" fill="none" stroke-width="4"/><circle cx="212" cy="-160" r="31" fill="${ORANGE}"/><path d="M198-161l10 10 18-20" fill="none" stroke="${WHITE}" stroke-width="6"/><path d="M212-122v22q0 28-30 28h-42m13-12-13 12 13 12" fill="none" stroke-width="4"/><path d="M118-96H40v48h78" fill="none" stroke="${BLUE}" stroke-width="5"/></g>`;
const pencil = onTop(
  120,
  146,
  0,
  `<g transform="rotate(-16)"><path d="M-62-8H42v16H-62Z" fill="${ORANGE}" stroke-width="2.8"/><path d="M42-8 66 0 42 8Z" fill="${CREAM}" stroke-width="2.8"/><path d="M58-3 66 0l-8 3Z" fill="${INK}"/><path d="M-62-8h-14v16h14Z" fill="${SKY}" stroke-width="2.8"/></g>`
);

writeFileSync(
  new URL("../public/whiteboard.svg", import.meta.url),
  `${figure({
    body: [
      plinth({ d: D, material: "blue", w: W }),
      leg(60),
      leg(274),
      box({ ...BOARD, material: "cream", r: 6 }),
      face(BOARD.y + BOARD.d, sketch),
      pencil,
      machine({ receipt: false, x: 290, y: 48 }),
    ].join(""),
    bounds: [
      [0, 0, 262],
      [0, D, -44],
      [W, 0, 0],
      [W, D, -44],
    ],
    label: "The small machine beside a whiteboard with a half-drawn diagram.",
  })}\n`
);
