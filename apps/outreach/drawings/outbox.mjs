// pnpm draw: the machine beside an outbox of letters, for sign-in and the empty lists.
import { writeFileSync } from "node:fs";
import {
  box,
  face,
  figure,
  INK,
  machine,
  ORANGE,
  plinth,
  SKY,
  WHITE,
} from "../../../.agents/skills/decocereus-design/kit/model.mjs";

const W = 430;
const D = 200;
const TRAY = { d: 116, w: 180, x: 216, y: 52 };
const LETTER = { d: 5, h: 104, material: "white", r: 2, w: 152 };

const letter = ({ x, y, z, art = "" }) =>
  box({ ...LETTER, plain: true, stroke: 2.8, x, y, z }) +
  face(y + LETTER.d, `<g transform="translate(${x} ${-z})">${art}</g>`);
// The nearest one shows its address, a stamp and the tick for finished work.
const front = `<rect x="112" y="-94" width="28" height="30" rx="3" fill="${SKY}" stroke-width="2.6"/><path d="M14-84h52M14-68h36" fill="none" stroke-width="3.4"/><circle cx="76" cy="-40" r="21" fill="${ORANGE}" stroke-width="2.8"/><path d="M66-41l7 8 14-14" fill="none" stroke="${WHITE}" stroke-width="5"/>`;
const flap = `<path d="M2-102l74 50 74-50" fill="none" stroke="${INK}" stroke-width="2.8"/>`;

writeFileSync(
  new URL("../src/assets/outbox.svg", import.meta.url),
  `${figure({
    body: [
      plinth({ d: D, material: "blue", w: W }),
      machine({ receipt: false, x: 28, y: 46 }),
      box({ ...TRAY, h: 12, material: "orange", r: 6 }),
      box({ ...TRAY, d: 10, h: 66, material: "orange", plain: true, r: 4 }),
      letter({ art: flap, x: 238, y: 78, z: 62 }),
      letter({ art: flap, x: 226, y: 104, z: 40 }),
      letter({ art: front, x: 232, y: 130, z: 20 }),
      box({
        ...TRAY,
        d: 10,
        h: 46,
        material: "orange",
        plain: true,
        r: 4,
        y: TRAY.y + TRAY.d - 10,
      }),
    ].join(""),
    bounds: [
      [0, 0, 178],
      [0, D, -44],
      [W, 0, 0],
      [W, D, -44],
    ],
    label: "The small machine beside an orange outbox full of letters.",
  })}\n`
);
