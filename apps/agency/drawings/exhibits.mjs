// The smaller figures: three kinds of visitor, the apps board and the day ruler.
import { readFileSync } from "node:fs";
import { TOOLS } from "../src/lib/tools.ts";
import {
  at,
  box,
  CAMERA,
  CREAM,
  face,
  figure,
  flat,
  haloOf,
  INK,
  line,
  machine,
  machineFace,
  ORANGE,
  onTop,
  papers,
  pathOf,
  planOutline,
  plinth,
  SKY,
  WHITE,
} from "./kit.mjs";

const W = 430;
const D = 190;
// Same frame for all three, so they line up side by side.
const bounds = [
  [0, 0, 250],
  [0, D, -44],
  [W, 0, 0],
  [W, D, -44],
];
const exhibit = (className, label, body) =>
  figure({
    body: body.join(""),
    bounds,
    className: `exhibit ${className}`,
    defs: "",
    label,
  });

const pencil = `<g transform="rotate(-24)"><path d="M-44-6H34L50 0 34 6H-44Z" fill="${ORANGE}" stroke-width="2.6"/><path d="M-44-6h12V6h-12Z" fill="${SKY}" stroke-width="2.6"/></g>`;
const byHand = exhibit(
  "by-hand",
  "A tall pile of paperwork beside the small machine that takes it over.",
  [
    plinth({ d: D, w: W }),
    papers({ count: 12, x: 44, y: 44 }),
    onTop(112, 92, 156, pencil),
    machine({ x: 238, y: 36 }),
  ]
);

const row = (i) =>
  `<g transform="translate(24 ${56 + i * 38})"><rect width="20" height="20" rx="5" fill="${i < 2 ? ORANGE : WHITE}" stroke-width="2.6"/>${i < 2 ? `<path d="M4 10l5 5 8-10" fill="none" stroke="${WHITE}" stroke-width="3.4"/>` : ""}<path d="M32 10H${[104, 86, 96][i]}" fill="none" stroke-width="4"/></g>`;
const inSoftware = exhibit(
  "in-software",
  "A computer screen with the small machine built into it.",
  [
    plinth({ d: D, material: "orange", w: W }),
    box({ d: 104, h: 12, material: "navy", r: 10, w: 170, x: 130, y: 40 }),
    box({ d: 20, h: 30, material: "blue", r: 4, w: 58, x: 186, y: 70, z: 10 }),
    box({
      d: 24,
      h: 206,
      material: "blue",
      r: 10,
      w: 362,
      x: 34,
      y: 66,
      z: 32,
    }),
    face(
      90,
      `<g transform="translate(48 -224)"><rect width="334" height="176" rx="8" fill="${WHITE}" stroke-width="2.8"/><path d="M0 34H334" fill="none" stroke-width="2.6"/>${[ORANGE, SKY, CREAM].map((fill, i) => `<circle cx="${18 + i * 17}" cy="17" r="5" fill="${fill}" stroke-width="2.2"/>`).join("")}${[0, 1, 2].map(row).join("")}<rect x="146" y="46" width="176" height="122" rx="12" fill="${INK}" stroke="none"/></g>`
    ),
    box({ d: 44, h: 106, r: 14, w: 152, x: 202, y: 90, z: 66 }),
    face(134, `<g transform="translate(278 -74)">${machineFace()}</g>`),
  ]
);

function gear(radius, teeth) {
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const turn = (i / (teeth * 4)) * Math.PI * 2;
    const r = i % 4 < 2 ? radius : radius * 0.78;
    return `${(r * Math.cos(turn)).toFixed(1)} ${(r * Math.sin(turn)).toFixed(1)}`;
  });
  return `<path d="M${points.join("L")}Z" fill="${ORANGE}" stroke-width="2.8"/><circle r="${radius * 0.32}" fill="${CREAM}" stroke-width="2.8"/>`;
}
const LIFTED = 66;
const RIM = 118;
const post = (x) =>
  `${line(
    [
      [x, 60, RIM],
      [x, 60, RIM + LIFTED],
    ],
    9
  )}${line(
    [
      [x, 60, RIM],
      [x, 60, RIM + LIFTED],
    ],
    4,
    "#668cf3"
  )}`;
const plaster = `<g transform="translate(191 -103) rotate(18) scale(.86)"><rect x="-21" y="-8" width="42" height="16" rx="8" fill="${ORANGE}" stroke-width="2.6"/><path d="M-6-8V8M6-8V8" stroke-width="2"/></g>`;
const lidSlot = [
  [101, 84, RIM + LIFTED + 16],
  [181, 84, RIM + LIFTED + 16],
  [181, 100, RIM + LIFTED + 16],
  [101, 100, RIM + LIFTED + 16],
];
const receipt = `<path d="M-34 6V-66l7-7 7 7 7-7 7 7 7-7 7 7 7-7 7 7 6-6V6Z" fill="${WHITE}" stroke-width="2.8"/><path d="M-22-50H6M-22-37H0M-22-24H-6" fill="none" stroke-width="2.6"/><path d="M10-36l7 7 13-16" fill="none" stroke="${ORANGE}" stroke-width="6"/>`;
const tools = `<g transform="translate(320 -34)"><path d="M-3 0V-62H3V0Z" fill="${WHITE}" stroke-width="2.6"/><path d="M-12-62h24l3-12v-34q0-10-15-10t-15 10v34Z" fill="${ORANGE}" stroke-width="3"/><path d="M-5-72v-34M5-72v-34" stroke-width="2.4"/></g><path d="M347-34v-50q-14-7-12-24 2-9 9-14v20h16v-20q7 5 9 14 2 17-12 24v50Z" fill="${WHITE}" stroke-width="3"/>`;
const repair = exhibit(
  "repair",
  "The small machine with its lid up and loose gears. Then the lid closes and it smiles.",
  [
    plinth({ d: D, material: "blue", w: W }),
    '<defs><clipPath id="gear-clip"><rect x="-90" y="-120" width="180" height="120"/></clipPath></defs>',
    machine({ mood: "asking", receipt: false, x: 66, y: 36 }),
    face(154, plaster),
    face(
      154,
      '<path class="smile" d="M115-37Q141-25 167-37" fill="none" stroke-width="4.8"/>'
    ),
    `<path d="${planOutline({ d: 94, r: 8, w: 126, x: 78, y: 48 }, RIM, CAMERA, 8)}" fill="${INK}" stroke-width="2"/>`,
    `<g class="posts">${post(90)}${post(192)}</g>`,
    face(
      98,
      `<g transform="translate(141 ${-RIM})" clip-path="url(#gear-clip)"><g class="gears"><g transform="translate(-24 -8)"><g class="gear">${gear(34, 9)}</g></g><g transform="translate(30 -4)"><g class="gear back">${gear(23, 7)}</g></g></g></g>`
    ),
    `<g class="lid">${box({ d: 118, h: 16, r: 14, w: 150, x: 66, y: 36, z: RIM + LIFTED })}${flat(lidSlot, INK)}<g class="finished">${face(92, `<g transform="translate(145 ${-RIM - LIFTED - 16})">${receipt}</g>`)}</g></g>`,
    box({ d: 66, h: 34, material: "sky", r: 8, w: 84, x: 292, y: 58 }),
    face(92, tools),
  ]
);

// ---- the apps board
const KEY = 96;
const GAP = 14;
const apps = Object.values(TOOLS);
const boardWidth = apps.length * (KEY + GAP) + GAP;
const key = (tool, i) => {
  const x = GAP + i * (KEY + GAP);
  return `${box({ d: 98, h: 3, material: "navy", plain: true, r: 10, stroke: 2, w: KEY + 6, x: x - 3, y: 17, z: 8 })}<g class="key">${box({ d: 92, h: 24, material: "white", r: 10, w: KEY, x, y: 20, z: 10 })}${onTop(x + KEY / 2, 66, 34, `<path transform="scale(2.3 2.5) translate(-12 -12)" d="${tool.path}" fill="${tool.color}" stroke="none"/>`)}</g>`;
};
const cable = pathOf(
  [
    [boardWidth - 4, 70, -10],
    [boardWidth + 26, 70, -14],
    [boardWidth + 52, 64, -14],
    [boardWidth + 92, 62, -10],
  ].map(at)
);
const cord = (color, width, extra = "") =>
  `<path d="${cable}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const board = figure({
  body: [
    `<path d="${haloOf({ d: 178, r: 20, w: boardWidth + 300, x: -14, y: -10 }, -40, 14, CAMERA)}" fill="${INK}" opacity=".1" stroke="none"/>`,
    box({
      d: 132,
      h: 30,
      material: "blue",
      r: 16,
      w: boardWidth,
      x: 0,
      y: 0,
      z: -22,
    }),
    line(
      [
        [20, 132, -8],
        [boardWidth - 20, 132, -8],
      ],
      2.2,
      "#7f97f0"
    ),
    cord(INK, 15),
    cord(ORANGE, 9),
    cord(
      CREAM,
      5,
      'class="pulse" pathLength="1" stroke-dasharray=".22 2" stroke-dashoffset=".3"'
    ),
    ...apps.map(key),
    machine({ x: boardWidth + 88, y: 8, z: -22 }),
  ].join(""),
  bounds: [
    [0, 0, 40],
    [0, 132, -40],
    [boardWidth + 250, 0, 170],
    [boardWidth + 250, 132, -40],
  ],
  className: "board",
  defs: "",
  label: "Keys for seven apps on one board, plugged into the small machine.",
});

// ---- the day ruler
const DAY = 24;
const LAST = 46;
const day = (n) => 40 + n * DAY;
const length = LAST * DAY + 100;
const block = ([from, to, height, material, text], i) => {
  const label = text
    ? face(
        76,
        `<text class="printed" x="${day((from + to) / 2)}" y="${9 - height / 2}" font-size="26" text-anchor="middle" fill="${INK}" stroke="none">${text}</text>`
      )
    : "";
  return `<g class="phase phase-${i + 1}">${box({ d: 58, h: height, material, r: 7, w: (to - from) * DAY - 4, x: day(from) + 2, y: 18 })}${label}</g>`;
};
const ticks = Array.from({ length: LAST + 1 }, (_, n) =>
  line(
    [
      [day(n), 150, 7],
      [day(n), n % 5 ? 160 : 166, 7],
    ],
    n % 5 ? 2 : 3.2
  )
).join("");
const numbers = [0, 10, 20, 30, 40]
  .map((n) =>
    onTop(
      day(n),
      192,
      7,
      `<text class="count" transform="scale(1 1.35)" y="1.5" text-anchor="middle" font-size="19" fill="${INK}" stroke="none">${n}</text>`
    )
  )
  .join("");
const cup = readFileSync(
  new URL("../src/assets/cup.svg", import.meta.url),
  "utf8"
);
const cupArt = cup.slice(cup.indexOf(">") + 1, cup.lastIndexOf("</svg>"));
const pointer = [
  [day(0) - 7, 132, 8],
  [day(0) + 7, 132, 8],
  [day(0), 149, 8],
];
const carriage = [
  box({
    d: 40,
    h: 12,
    material: "orange",
    r: 9,
    w: 68,
    x: day(0) - 34,
    y: 92,
    z: 6,
  }),
  `<path d="${pathOf(pointer.map(at), true)}" fill="${ORANGE}"/>`,
  face(
    112,
    `<g transform="translate(${day(0) - 52} -104) scale(.36)" stroke-width="7">${cupArt}</g>`
  ),
].join("");
const ruler = figure({
  body: [
    `<path d="${haloOf({ d: 236, r: 24, w: length + 30, x: -16, y: -14 }, -52, 16, CAMERA)}" fill="${INK}" opacity=".1" stroke="none"/>`,
    box({
      d: 206,
      h: 34,
      material: "blue",
      r: 18,
      w: length,
      x: -10,
      y: 0,
      z: -34,
    }),
    line(
      [
        [14, 206, -17],
        [length - 34, 206, -17],
      ],
      2.4,
      "#7f97f0"
    ),
    ...[
      [0, 2, 96, "sky", "2"],
      [2, 16, 74, "orange", "14 days to build"],
      [16, LAST, 48, "cream", "30 days of support"],
    ].map(block),
    box({ d: 49, h: 7, r: 5, w: LAST * DAY + 44, x: 18, y: 150 }),
    ticks,
    numbers,
    `<path d="${planOutline({ d: 22, r: 11, w: LAST * DAY + 36, x: 22, y: 100 }, 0, CAMERA, 8)}" fill="${INK}" stroke-width="2"/>`,
    `<g class="carriage">${carriage}</g>`,
  ].join(""),
  bounds: [
    [-10, 0, 110],
    [-10, 206, -34],
    [length - 10, 0, 60],
    [length - 10, 206, -34],
  ],
  className: "ruler",
  defs: "",
  label:
    "A ruler in days, from 0 to 46. Two days for the recommendation, 14 days to build and 30 days of support. A smiling coffee cup slides along it.",
});

export const EXHIBITS = {
  board,
  "by-hand": byHand,
  "in-software": inSoftware,
  repair,
  ruler,
};
const round = (n) => Number(n.toFixed(2));
export const FIGURES = {
  // How far the lid drops, and how far the cup slides per day, in drawing units.
  day: at([DAY, 0, 0]).map(round),
  lid: round(-at([0, 0, LIFTED])[1]),
};
