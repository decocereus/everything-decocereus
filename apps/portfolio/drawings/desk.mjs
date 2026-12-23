// pnpm draw: Amartya's room, in the same world and camera as the café on the agency site.
// The people, cat, mug and plant are the shared flat drawings. Edit this file, not src/assets/desk.svg.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  at,
  BLUE,
  box,
  CREAM,
  cylinder,
  face,
  HALFTONE,
  INK,
  line,
  MID,
  machine,
  ORANGE,
  onTop,
  SKY,
  WHITE,
} from "../../../.agents/skills/decocereus-design/kit/model.mjs";
import { readCafe } from "../../agency/drawings/cafe-parts.mjs";

const AGENCY = new URL("../../agency/", import.meta.url);
const INDENTATION = /\n[ \t]*/g;
const flatten = (path) =>
  readFileSync(new URL(path, AGENCY), "utf8").replace(INDENTATION, " ");
const cafe = readCafe(fileURLToPath(new URL("drawings/cafe.svg", AGENCY)));
const portrait = flatten("src/assets/consultant.svg");

// One element and everything in it, found by the text its opening tag starts with.
const TAG = /<(\/?)g\b[^>]*>/g;
function group(source, opening) {
  const start = source.indexOf(opening);
  let depth = 0;
  for (const match of source.slice(start).matchAll(TAG)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) {
      return source.slice(start, start + match.index + match[0].length);
    }
  }
  throw new Error(`No closing tag for ${opening}`);
}

const ROOM = { back: -150, front: 262, left: -30, right: 990, wall: 610 };
const DESK = { back: 0, front: 166, left: 66, right: 906, top: 194 };
const many = (count, draw) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");
const on = (y, x, z, drawing, extra = "") =>
  face(y, `<g transform="translate(${x} ${-z})${extra}">${drawing}</g>`);

// ---- the room
const floor =
  box({
    d: ROOM.front - ROOM.back,
    h: 40,
    material: [SKY, CREAM, "#e9dcb6"],
    plain: true,
    r: 22,
    w: ROOM.right - ROOM.left,
    x: ROOM.left,
    y: ROOM.back,
    z: -40,
  }) +
  [30, 90, 150, 210]
    .map((y) =>
      line(
        [
          [ROOM.left + 4, y, 0],
          [ROOM.right - 4, y, 0],
        ],
        2,
        MID
      )
    )
    .join("");
const rug = onTop(
  470,
  186,
  0,
  `<rect x="-330" y="-56" width="660" height="104" rx="52" fill="${ORANGE}" stroke-width="3"/><rect x="-314" y="-44" width="628" height="80" rx="40" fill="none" stroke="${CREAM}" stroke-width="3" stroke-dasharray="14 9"/>`
);

const SKYLINE = [
  [0, 66, 74],
  [70, 50, 112],
  [124, 72, 60],
  [200, 46, 130],
  [250, 80, 86],
];
const buildings = SKYLINE.map(
  ([x, w, h]) =>
    `<path d="M${x} 0V${-h}h${w}V0" stroke-width="2.4"/>${many(Math.floor(h / 26), (row) => many(Math.floor(w / 18), (col) => `<path class="${(row * 3 + col * 5 + x) % 4 < 2 ? "lit" : "pane"}" d="M${x + 9 + col * 17} ${-h + 12 + row * 24}h7v10h-7Z" stroke="none"/>`))}`
).join("");
const view = `<g class="day"><rect width="330" height="224" y="-224" fill="#e2ecff"/><circle cx="252" cy="-128" r="42" fill="${ORANGE}"/><path d="M28-172q8-20 28-14 14-20 34-2 20-2 20 16Z" fill="${WHITE}" stroke-width="2.4"/><g fill="${MID}">${buildings}</g></g><g class="night"><rect width="330" height="224" y="-224" fill="#0b1439"/><path d="M262-196a34 34 0 1 0 26 52 30 30 0 1 1-26-52Z" fill="${CREAM}" stroke-width="2.4"/><g fill="${CREAM}" stroke="none">${[
  [36, -190],
  [92, -158],
  [140, -204],
  [186, -170],
  [60, -132],
]
  .map(([x, y]) => `<path d="M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>`)
  .join("")}</g><g fill="#182f9c">${buildings}</g></g>`;
const windowFrame = `<rect x="-14" y="-238" width="358" height="252" rx="4" fill="${CREAM}"/>${view}<path d="M165-224V0M0-112H330" stroke="${INK}" stroke-width="13"/><path d="M165-224V0M0-112H330" stroke="${CREAM}" stroke-width="7"/><rect width="330" height="224" y="-224" fill="none"/><path d="M-26 12h382v12H-26Z" fill="${WHITE}"/>`;

const BOOKS = [
  [16, 62, ORANGE],
  [16, 62, ORANGE],
  [16, 62, ORANGE],
  [20, 74, CREAM],
  [18, 68, SKY],
  [18, 68, SKY],
  [15, 58, WHITE],
  [15, 58, WHITE],
  [22, 78, "#24357c"],
];
function books() {
  let x = 0;
  return BOOKS.map(([w, h, color]) => {
    const spine = `<g transform="translate(${x} 0)"><rect width="${w}" height="${h}" y="${-h}" rx="1.5" fill="${color}" stroke-width="2.6"/><path d="M4 ${-h + 12}h${w - 8}M4 -12h${w - 8}" stroke="${color === "#24357c" ? CREAM : INK}" stroke-width="2.2"/></g>`;
    x += w;
    return spine;
  }).join("");
}
const shelf = (x, z, w) =>
  box({
    d: 44,
    h: 10,
    material: "cream",
    plain: true,
    r: 2,
    w,
    x,
    y: ROOM.back + 14,
    z,
  });

const guitar = `<g transform="rotate(4)"><path d="M-9-176h18v124h-18Z" fill="#24357c" stroke-width="2.8"/>${many(6, (i) => `<path d="M-9 ${-164 + i * 18}h18" stroke="${CREAM}" stroke-width="1.8"/>`)}<path d="M-13-214q13-9 26 0l-3 40h-20Z" fill="${CREAM}" stroke-width="2.8"/><path d="M-18-206h5m-5 14h5m26-14h5m-5 14h5" stroke-width="4"/><path d="M0-62c30 0 44 14 40 38-2 13-2 18 8 32 22 34 2 72-48 72s-70-38-48-72c10-14 10-19 8-32-4-24 10-38 40-38Z" fill="${ORANGE}"/><path d="M-37-20c1 12 0 18-9 30-22 34-2 70 46 70-34-8-48-32-34-64 6-14 4-24-3-36Z" fill="url(#dc-shade)" stroke="none"/><circle cy="0" r="16" fill="${INK}"/><circle cy="0" r="21" fill="none" stroke="${CREAM}" stroke-width="2.4"/><path d="M-20 48h40" stroke-width="7"/><path d="M-4-174V46M4-174V46" stroke="${CREAM}" stroke-width="1.6"/></g>`;
const pennant = `<path d="M0-30L150 0 0 30Z" fill="${WHITE}"/><path d="M0-30l20 4v52L0 30Z" fill="${BLUE}" stroke-width="2.6"/><text x="30" y="5" fill="${INK}" stroke="none" font-size="12.5" font-weight="700" font-family="var(--font-geist-sans), sans-serif">HALA MADRID</text>`;
const wall =
  box({
    d: 14,
    h: ROOM.wall,
    material: [CREAM, "var(--desk-wall, #2344d5)", CREAM],
    plain: true,
    r: 1,
    w: ROOM.right - ROOM.left - 24,
    x: ROOM.left + 12,
    y: ROOM.back + 2,
  }) +
  face(
    ROOM.back + 16,
    `<path d="M-16-92H976" stroke-width="2.6"/><path d="M-16-90H976V-2H-16Z" fill="${INK}" opacity=".22" stroke="none"/>`
  ) +
  on(ROOM.back + 16, 316, 348, windowFrame) +
  on(ROOM.back + 16, 688, 560, pennant) +
  on(ROOM.back + 18, 904, 350, guitar) +
  shelf(52, 408, 214) +
  on(ROOM.back + 40, 66, 418, books()) +
  on(ROOM.back + 40, 240, 418, '<use href="#plant" transform="scale(1.05)"/>');

// ---- behind the desk
const person = on(
  -6,
  494,
  DESK.top + 172,
  `<g clip-path="url(#seated)">${group(
    portrait,
    '<g transform="translate(172 113)'
  ).replace(/transform="[^"]*"/, 'transform="scale(1.3)"')}</g>`
);

const leg = (x) =>
  box({
    d: 26,
    h: DESK.top - 16,
    material: "blue",
    r: 4,
    w: 26,
    x,
    y: DESK.front - 40,
  });
const drawers =
  box({
    d: 130,
    h: DESK.top - 30,
    material: "blue",
    r: 5,
    w: 180,
    x: 700,
    y: 22,
    z: 14,
  }) +
  face(
    152,
    [0, 1]
      .map(
        (i) =>
          `<rect x="712" y="${-166 + i * 74}" width="154" height="66" rx="5" fill="none" stroke-width="2.6"/><path d="M774 ${-136 + i * 74}h30" stroke="${CREAM}" stroke-width="6"/>`
      )
      .join("")
  );
const panel = box({
  d: 10,
  h: 96,
  material: "blue",
  plain: true,
  r: 1,
  w: 590,
  x: 112,
  y: 12,
  z: DESK.top - 112,
});
const desk =
  panel +
  leg(92) +
  drawers +
  box({
    d: DESK.front - DESK.back,
    h: 16,
    material: "cream",
    r: 9,
    w: DESK.right - DESK.left,
    x: DESK.left,
    y: DESK.back,
    z: DESK.top - 16,
  });

// ---- on the desk
const lamp =
  cylinder({ h: 9, material: "orange", r: 26, x: 104, y: 60, z: DESK.top }) +
  on(
    60,
    104,
    DESK.top + 9,
    `<path d="M0-2L-26-86 34-150" fill="none" stroke-width="10"/><path d="M0-2L-26-86 34-150" fill="none" stroke="${CREAM}" stroke-width="4.4"/><circle cx="-26" cy="-86" r="7" fill="${ORANGE}" stroke-width="2.6"/><g transform="translate(38 -152) rotate(-28)"><path d="M-12-18h24l22 44h-68Z" fill="${ORANGE}"/><path d="M-26 26q26 16 52 0Z" class="bulb" stroke-width="2.6"/></g>`
  );
const light = on(
  60,
  104,
  DESK.top + 9,
  `<path class="glow" d="M24-116 88-140 290 14 42 14Z" fill="#ffd98a" stroke="none"/>`
);
const DECK = { d: 112, h: 34, w: 156, x: 168, y: 26 };
const deckTop = DESK.top + DECK.h;
const record =
  box({ ...DECK, material: "sky", r: 8, z: DESK.top }) +
  onTop(
    DECK.x + 64,
    DECK.y + 56,
    deckTop,
    `<circle r="49" fill="${INK}"/><g class="record">${[41, 33].map((r) => `<circle r="${r}" fill="none" stroke="#4a62b8" stroke-width="1.8" stroke-dasharray="${r * 1.7} ${r * 0.4}"/>`).join("")}<circle r="19" fill="${ORANGE}" stroke-width="2.4"/><path d="M-10-5h20" stroke-width="2.6"/></g><circle r="3" fill="${INK}"/><path d="M76-38L68 8 44 24" fill="none" stroke-width="8"/><path d="M76-38L68 8 44 24" fill="none" stroke="${CREAM}" stroke-width="3.4"/><circle cx="76" cy="-38" r="10" fill="${CREAM}" stroke-width="2.6"/>`
  );
const laptop = on(
  84,
  548,
  DESK.top,
  group(portrait, '<g transform="translate(211 317)').replace(
    /transform="[^"]*"/,
    'transform="scale(1.24)"'
  )
);
const mug = on(
  104,
  398,
  DESK.top,
  '<use href="#mug" transform="scale(-1.35 1.35)"/><g transform="translate(-12 -40)"><path class="steam" d="M0-3q-9-11-2-21t-3-19" fill="none" stroke="#fffef6" stroke-width="3"/><path class="steam late" d="M10-3q-9-11-2-21t-3-19" fill="none" stroke="#fffef6" stroke-width="3"/></g>'
);
const cat = group(
  cafe.loose.find((item) =>
    item.attributes.transform?.startsWith("translate(1099")
  ).xml,
  "<g"
).replace("translate(1099 603)", "translate(2 -13)");
const MACHINE = { x: 716, y: 22 };
const helper =
  machine({ ...MACHINE, receipt: false, z: DESK.top }) +
  on(MACHINE.y + 66, MACHINE.x + 78, DESK.top + 118, cat, " scale(1.12)");
const controller = onTop(
  632,
  130,
  DESK.top,
  `<path d="M-32-15q32-10 64 0 15 8 13 34-7 12-18-3-27-7-54 0-11 15-18 3-2-26 13-34Z" fill="${WHITE}" stroke-width="2.8"/><path d="M-24-1h14m-7-7v14" stroke-width="4"/><circle cx="18" cy="-6" r="4" fill="${ORANGE}" stroke-width="1.8"/><circle cx="26" cy="3" r="4" fill="${SKY}" stroke-width="1.8"/>`
);

// ---- on the floor
const football = `<circle cy="-31" r="31" fill="${WHITE}"/><path d="M0-46l13 10-5 15H-8l-5-15Z" fill="${INK}" stroke="none"/><path d="M0-46v-15M13-36l16-5M8-21l10 14M-8-21L-18-7M-13-36l-16-5" stroke-width="2.6"/><path d="M-14-58l14-4 14 4-7 6H-7ZM30-42v16l-7-3 2-11ZM-30-42v16l7-3-2-11ZM18-6L6-1l3-7ZM-18-6l12 5-3-7Z" fill="${INK}" stroke="none"/>`;
const front =
  on(
    228,
    22,
    0,
    '<use href="#plant" transform="translate(6 0) scale(1.75)"/>'
  ) + on(226, 610, 0, football);

const edges = [
  [ROOM.left, ROOM.back, ROOM.wall],
  [ROOM.right, ROOM.back, ROOM.wall],
  [ROOM.left, ROOM.front, -40],
  [ROOM.right, ROOM.front, -40],
  [ROOM.right, ROOM.back, 0],
].map(at);
const xs = edges.map(([x]) => x);
const ys = edges.map(([, y]) => y);
const frame = [
  Math.min(...xs) - 22,
  Math.min(...ys) - 4,
  Math.max(...xs) - Math.min(...xs) + 26,
  Math.max(...ys) - Math.min(...ys) + 8,
].map((n) => Number(n.toFixed(1)));

// Only the shared parts this scene uses.
const defs = ["leaf", "plant", "mug"]
  .map((id) => group(cafe.defs, `<g id="${id}"`))
  .join("");
const shade = `<pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse"><g fill="${INK}" stroke="none"><circle cx="1" cy="1" r=".85"/><circle cx="3.5" cy="3.5" r=".85"/></g></pattern>`;
const body = [
  floor,
  wall,
  rug,
  person,
  desk,
  record,
  light,
  lamp,
  laptop,
  mug,
  controller,
  helper,
  front,
].join("");

const src = new URL("../src/", import.meta.url);
writeFileSync(
  new URL("assets/desk.svg", src),
  `<svg xmlns="http://www.w3.org/2000/svg" class="desk" viewBox="${frame.join(" ")}" fill="${CREAM}" stroke="${INK}" stroke-width="3.25" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Amartya at a desk with a laptop, a record player, a small machine and a cat asleep on top of it. A guitar and a Real Madrid pennant hang on the wall."><defs>${HALFTONE}<clipPath id="seated"><rect x="-200" y="-260" width="420" height="440"/></clipPath>${shade}${defs}</defs>${body}</svg>\n`
);

// Where the page puts its buttons, in percent of the drawing.
const spot = (from, to) => {
  const [x1, y1] = at(from);
  const [x2, y2] = at(to);
  const [left, top, width, height] = frame;
  const percent = (n) => Number((n * 100).toFixed(2));
  return {
    height: percent(Math.abs(y2 - y1) / height),
    left: percent((Math.min(x1, x2) - left) / width),
    top: percent((Math.min(y1, y2) - top) / height),
    width: percent(Math.abs(x2 - x1) / width),
  };
};
writeFileSync(
  new URL("components/portfolio/desk-spots.json", src),
  `${JSON.stringify(
    {
      anime: spot([56, ROOM.back + 40, 502], [226, ROOM.back + 40, 410]),
      cat: spot([700, 80, 392], [880, 80, 312]),
      lamp: spot([62, 60, 388], [178, 60, 196]),
      music: spot([158, 60, 262], [330, 130, DESK.top]),
    },
    null,
    2
  )}\n`
);
