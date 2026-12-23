// Daybreak Café as a tabletop model. One unit is one unit of cafe.svg, whose floor sits at y = 603.
// x runs along the counter, y comes toward the viewer, z is up. `data-part` marks what cafe-motion.ts moves.
import { fileURLToPath } from "node:url";
import { readCafe } from "./cafe-parts.mjs";
import {
  at,
  BLUE,
  box,
  CAMERA,
  CREAM,
  cylinder,
  flat,
  HALFTONE,
  haloOf,
  INK,
  insetPlan,
  face as kitFace,
  line,
  MID,
  ORANGE,
  onTop,
  pathOf,
  planOutline,
  SKY,
  sideMatrix,
  translateAlong,
  WHITE,
} from "./kit.mjs";

const FLOOR = 603;
const art = readCafe(fileURLToPath(new URL("cafe.svg", import.meta.url)));
const face = (y, drawing) =>
  kitFace(y, `<g transform="translate(0 ${-FLOOR})">${drawing}</g>`);
const part = (name, drawing) => `<g data-part="${name}">${drawing}</g>`;
const many = (count, draw) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");

// Positions the page needs to move things.
const ROOM = { back: -172, front: 300, left: -46, right: 1640 };
const COUNTER = 160;
const BELT = { d: 92, w: 1496, x: 52, y: 54, z: 172 };
const LANE = BELT.y + BELT.d / 2;
const ORDERS = 66;
const DONE = 1424;
const PILE = 496;
const MACHINE = { height: 86, lift: 500, w: 128, x: 664, z: COUNTER + 72 };
const TRAY = { d: 46, w: 132, x: 812, y: 184 };
const SHEET = { d: 52, thickness: 8.5, w: 60 };
const SHEETS = 30;
const PILE_LIMIT = 34;

// ---- the room
function base() {
  const width = ROOM.right - ROOM.left;
  const depth = ROOM.front - ROOM.back;
  const halo = haloOf(
    {
      d: depth + 40,
      r: 30,
      w: width + 20,
      x: ROOM.left - 10,
      y: ROOM.back - 10,
    },
    -84,
    30,
    CAMERA
  );
  const tiles =
    many(16, (i) =>
      line(
        [
          [i * 105, 212, 0],
          [i * 105, ROOM.front - 3, 0],
        ],
        2,
        MID
      )
    ) +
    [232, 272]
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
  return `<path d="${halo}" fill="#0f2687" stroke="none" opacity=".55"/>${box({ d: depth, h: 44, material: [SKY, CREAM, "#e9dcb6"], plain: true, r: 22, w: width, x: ROOM.left, y: ROOM.back, z: -44 })}<g opacity=".8">${tiles}</g>${line(
    [
      [ROOM.left + 20, ROOM.front, -30],
      [ROOM.right - 20, ROOM.front, -30],
    ]
  )}`;
}

function wall() {
  // Leave out the flat backdrop, the floor pieces and the shadows under the old furniture.
  const kept = art.wall
    .filter(
      (item, i) =>
        i > 0 && !(i >= 148 && i <= 173) && !(item.tag === "ellipse" && i > 173)
    )
    .map((item) => item.xml)
    .join("");
  return (
    box({
      d: 16,
      h: 612,
      material: [CREAM, BLUE, CREAM],
      plain: true,
      r: 1,
      w: 1640,
      x: -20,
      y: ROOM.back + 4,
    }) +
    face(
      ROOM.back + 20,
      `<g>${kept}<rect x="-19" y="497" width="1638" height="104" fill="#1a37b8" stroke="none"/><path d="M-19 497H1619" fill="none"/></g>`
    )
  );
}

const people = face(
  0,
  `<g transform="translate(-18 33)">${art.people.shop}</g>${art.people.maker}${art.people.artist}${art.people.team}`
);
const UNUSED_LABELS = /inbox-stack|tracking|call\b/;
const labels = face(
  0,
  art.loose
    .filter(
      ({ attributes: { class: name } }) => name && !UNUSED_LABELS.test(name)
    )
    .map((item) => item.xml)
    .join("")
    .replace("Report ready", "Orders sent")
);

// ---- the counter
const badge = (x) =>
  `<g transform="translate(${x} 524)"><circle r="45" fill="${CREAM}"/><circle r="39" fill="${BLUE}"/><path d="M-19-6h34v14q-2 14-17 14t-17-14Z" fill="${CREAM}"/><path d="M15-2q14-2 12 8t-14 8" fill="none" stroke="${CREAM}" stroke-width="4.6"/><path d="M-9-13q-5-6 0-11m9 11q-5-6 0-11m9 11q-5-6 0-11" fill="none" stroke="${CREAM}" stroke-width="3.4"/></g>`;
const counter =
  box({ d: 196, h: 150, r: 5, w: 1550, x: 26, y: 6 }) +
  face(
    202,
    `${many(68, (i) => `<path d="M${(44 + i * 22.8).toFixed(1)} 458V588" stroke="#8c93ad" stroke-width="1.6"/>`)}<path d="M28 590H1574V603H28Z" fill="${INK}" stroke="none"/>${[190, 780, 1370].map(badge).join("")}`
  ) +
  box({ d: 212, h: 14, r: 8, w: 1582, x: 10, y: 0, z: 146 });

function belt() {
  const run = { d: BELT.d, r: BELT.d / 2, w: BELT.w, x: BELT.x, y: BELT.y };
  const far = BELT.y + 9;
  const near = BELT.y + BELT.d - 9;
  const slats = many(49, (i) =>
    line(
      [
        [32 + i * 32, far, BELT.z],
        [32 + i * 32, near, BELT.z],
      ],
      2.6,
      "#4a62b8"
    )
  );
  const rivets = many(19, (i) => {
    const [x, y] = at([110 + i * 77, BELT.y + BELT.d, COUNTER + 6]);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${CREAM}" stroke-width="1.6"/>`;
  });
  return `${box({ ...run, h: 12, material: "blue", z: COUNTER })}<path d="${planOutline(insetPlan(run, 8), BELT.z, CAMERA, 12)}" fill="${INK}" stroke-width="2"/><g clip-path="url(#belt-clip)">${part("slats", slats)}</g>${rivets}`;
}
const beltClip = `<clipPath id="belt-clip"><path d="${planOutline(insetPlan({ d: BELT.d, r: BELT.d / 2, w: BELT.w, x: BELT.x, y: BELT.y }, 10), BELT.z, CAMERA, 12)}"/></clipPath>`;

function endBox(x, label, name) {
  const right = x + 112;
  const mouth = [
    [right, 58, COUNTER + 12],
    [right, 146, COUNTER + 12],
    [right, 146, COUNTER + 56],
    [right, 58, COUNTER + 56],
  ];
  return (
    box({
      d: 120,
      h: 96,
      material: "orange",
      r: 9,
      w: 112,
      x,
      y: 40,
      z: COUNTER,
    }) +
    box({ d: 104, h: 8, r: 6, w: 96, x: x + 8, y: 48, z: COUNTER + 96 }) +
    flat(mouth, INK) +
    face(
      160,
      `<g transform="translate(${x + 56} ${FLOOR - COUNTER})"><rect x="-44" y="-74" width="88" height="48" rx="7" fill="${CREAM}" stroke-width="2.6"/><g fill="${INK}" stroke="none" text-anchor="middle"><text class="printed" y="-54" font-size="16">${label}</text><text class="count" data-part="${name}" y="-34" font-size="19">0</text></g></g>`
    )
  );
}

// ---- the machine that gets lowered onto the counter
const left = MACHINE.x - MACHINE.w / 2;
const top = MACHINE.z + MACHINE.height;
const front = 174;
const legHeight = MACHINE.z - COUNTER + 4;
const leg = (x) =>
  box({
    d: 20,
    h: legHeight,
    material: "blue",
    r: 4,
    w: 20,
    x,
    y: front - 20,
    z: COUNTER,
  });
const foot = (x) =>
  box({
    d: 28,
    h: 7,
    material: "navy",
    r: 4,
    w: 32,
    x,
    y: front - 24,
    z: COUNTER,
  });
const backLegs = box({
  d: 20,
  h: legHeight,
  material: "blue",
  r: 4,
  w: MACHINE.w - 12,
  x: left + 6,
  y: 34,
  z: COUNTER,
});
const spoke = (angle) =>
  `<path d="M0-17V-8" stroke="${CREAM}" stroke-width="4.4" transform="rotate(${angle})"/>`;
const reel = (x) =>
  `<circle cx="${x}" cy="-45" r="21" fill="${BLUE}" stroke-width="2.6"/><g transform="translate(${x} -45)"><g class="reel">${[0, 60, 120, 180, 240, 300].map(spoke).join("")}<circle r="7" fill="${ORANGE}" stroke-width="2.4"/></g></g>`;
const receipt = `<g class="receipt"><path d="M-30 6V-58l6-6 7 6 7-6 6 6 7-6 6 6 7-6 6 6 6-5V6Z" fill="${WHITE}" stroke-width="2.6"/><path d="M-20-42H4M-20-31H0M-20-20H-6" fill="none" stroke-width="2.4"/><path d="M8-30l6 6 11-14" fill="none" stroke="${ORANGE}" stroke-width="5"/></g>`;
const slot = [
  [MACHINE.x - 28, 68, top],
  [MACHINE.x + 44, 68, top],
  [MACHINE.x + 44, 82, top],
  [MACHINE.x - 28, 82, top],
];
const ropes = [MACHINE.x - 40, MACHINE.x + 44]
  .map((x) =>
    line(
      [
        [x, 100, top],
        [x, 100, top + 700],
      ],
      3.6
    )
  )
  .join("");
const machine = [
  part("ropes", ropes),
  leg(left + 4),
  leg(left + MACHINE.w - 24),
  foot(left - 2),
  foot(left + MACHINE.w - 30),
  box({
    d: front - 30,
    h: MACHINE.height,
    r: 13,
    w: MACHINE.w,
    x: left,
    y: 30,
    z: MACHINE.z,
  }),
  flat(slot, INK),
  face(
    76,
    `<g transform="translate(${MACHINE.x + 8} ${FLOOR - top})" clip-path="url(#receipt-clip)">${receipt}</g>`
  ),
  cylinder({
    h: 12,
    material: "orange",
    r: 13,
    x: MACHINE.x - 34,
    y: 122,
    z: top,
  }),
  cylinder({ h: 5, r: 6, x: MACHINE.x - 34, y: 122, z: top + 12 }),
  cylinder({ h: 14, material: "sky", r: 7, x: MACHINE.x + 30, y: 124, z: top }),
  face(
    front,
    `<g transform="translate(${MACHINE.x} ${FLOOR - MACHINE.z})">${reel(-27)}${reel(27)}<path data-part="mouth" d="M-22-13Q0-4 22-13" fill="none" stroke-width="4.4"/>${[-46, 46].map((x) => `<circle cx="${x}" cy="-14" r="3" fill="${ORANGE}" stroke-width="2"/>`).join("")}</g>`
  ),
].join("");
const press =
  box({
    d: 40,
    h: 30,
    material: "navy",
    r: 5,
    w: 48,
    x: MACHINE.x - 24,
    y: LANE - 20,
    z: MACHINE.z - 26,
  }) +
  box({
    d: 48,
    h: 9,
    material: "orange",
    r: 5,
    w: 58,
    x: MACHINE.x - 29,
    y: LANE - 24,
    z: MACHINE.z - 34,
  });
const speech = face(
  front,
  `<g class="objection" transform="translate(${MACHINE.x - 34} 178)"><g class="chat" style="transform-origin:0 16px"><rect fill="${INK}" height="38" rx="16" stroke-width="2" width="166" x="-83" y="-21"/><path d="M-10 17l6 23 18-23" fill="${INK}" stroke="none"/><text class="printed" fill="${CREAM}" font-size="15.6" stroke="none" text-anchor="middle" y="6">That’s not an order.</text></g></g>`
);

// ---- paper
const paperTop = SHEET.thickness - 1.5;
const paper = box({
  d: SHEET.d,
  h: paperTop,
  material: "white",
  plain: true,
  r: 5,
  stroke: 2.4,
  w: SHEET.w,
  x: -SHEET.w / 2,
  y: -SHEET.d / 2,
});
const mark = (points, color = INK, width = 2.4) =>
  `<path d="${pathOf(points.map(([x, y]) => at([x, y, paperTop])))}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const writing =
  mark([
    [-20, -14],
    [14, -14],
  ]) +
  mark([
    [-20, -4],
    [6, -4],
  ]) +
  mark([
    [-20, 6],
    [10, 6],
  ]);
const tick = mark(
  [
    [-16, 0],
    [-5, 13],
    [18, -13],
  ],
  ORANGE,
  8
);
// Reused by every sheet, so sixty of them stay small.
const symbols = `<g id="sheet">${paper}</g><g id="writing">${writing}</g><g id="tick">${tick}</g>`;
const hidden = 'style="display:none"';
const sheets = many(
  SHEETS,
  () =>
    `<g data-part="sheet" ${hidden}><use href="#sheet"/><use href="#writing" data-part="raw"/><use href="#tick" data-part="ticked" ${hidden}/></g>`
);
const pile = many(PILE_LIMIT, (i) => {
  const x = PILE + [0, 3, -3, 2, -2, 4, -1][i % 7];
  const y = LANE + [0, -2, 2, 1, -3][i % 5];
  return `<g data-part="stacked" ${hidden}><g transform="${translateAlong(CAMERA, [x, y, BELT.z + i * SHEET.thickness])}"><use href="#sheet"/><use href="#writing"/></g></g>`;
});

// ---- the tray for whatever needs a person
const trayLeft = TRAY.x - TRAY.w / 2;
const lip = (y, h) =>
  box({
    d: 4,
    h,
    material: "sky",
    plain: true,
    r: 2,
    w: TRAY.w,
    x: trayLeft,
    y,
    z: COUNTER + 4,
  });
const trayBack =
  box({
    d: TRAY.d,
    h: 4,
    material: "sky",
    r: 5,
    w: TRAY.w,
    x: trayLeft,
    y: TRAY.y - TRAY.d / 2,
    z: COUNTER,
  }) + lip(TRAY.y - TRAY.d / 2, 16);
const trayFront =
  lip(TRAY.y + TRAY.d / 2 - 4, 14) +
  face(
    TRAY.y + TRAY.d / 2,
    `<text class="printed" x="${TRAY.x}" y="${FLOOR - COUNTER - 7.5}" fill="${INK}" stroke="none" text-anchor="middle" font-size="12">Needs you</text>`
  );

// ---- the cat, once on the floor and once for the belt
const loose = (transform) =>
  art.loose.find((item) => item.attributes.transform?.startsWith(transform))
    .xml;
const cat = loose("translate(1099").replace(
  "translate(1099 603)",
  "translate(0 -13)"
);
const beltCat = `<g data-part="belt-cat" ${hidden}><g transform="${sideMatrix([0, 0], 0, CAMERA, "left")} scale(.92)">${cat}</g></g>`;
const floorCat =
  onTop(
    1010,
    262,
    0,
    '<ellipse cx="8" cy="4" rx="96" ry="22" fill="url(#shade)" stroke="none"/>'
  ) + face(262, `<g transform="translate(1010 ${FLOOR})">${cat}</g>`);
const floorThings = face(
  250,
  `<g transform="translate(-1205 12)">${loose("translate(1532")}</g><use href="#plant" transform="translate(60 603) scale(1.5)"/><use href="#plant" transform="translate(1530 603) scale(1.7)"/>`
);

const edges = [
  [ROOM.left, ROOM.back, 612],
  [ROOM.right, ROOM.back, 612],
  [ROOM.left, ROOM.front, -44],
  [ROOM.right, ROOM.front, -44],
  [ROOM.right, ROOM.back, -44],
  [ROOM.left, ROOM.back, 0],
].map(at);
const xs = edges.map(([x]) => x);
const ys = edges.map(([, y]) => y);
const view = [
  Math.min(...xs) - 6,
  Math.min(...ys) - 6,
  Math.max(...xs) - Math.min(...xs) + 12,
  Math.max(...ys) - Math.min(...ys) + 34,
].map((n) => Number(n.toFixed(1)));

const body = [
  base(),
  wall(),
  people,
  labels,
  counter,
  belt(),
  part("pile", pile),
  part("back-legs", backLegs),
  part("lane", sheets + beltCat),
  part("press", press),
  part("machine", machine),
  endBox(ORDERS, "Orders", "waiting"),
  endBox(DONE, "Done", "finished"),
  trayBack,
  part("tray", ""),
  trayFront,
  speech,
  floorThings,
  part("floor-cat", floorCat),
].join("");

export const CAFE = `<svg class="room" viewBox="${view.join(" ")}" width="${view[2]}" height="${view[3]}" fill="${CREAM}" stroke="${INK}" stroke-width="3.25" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A model of Daybreak Café. Orders pile up on the counter until Amartya lowers a small machine onto it. The machine clears the pile and puts a tick on each order. When the cat rides past on the belt, the machine sends it to a tray marked Needs you."><defs>${art.defs}${HALFTONE}${beltClip}<clipPath id="receipt-clip"><rect x="-50" y="-90" width="100" height="90"/></clipPath>${symbols}</defs>${body}</svg>`;

// What cafe-motion.ts needs to place things in the drawing.
export const MODEL = {
  // World units to drawing units along each axis.
  axes: [at([1, 0, 0]), at([0, 1, 0]), at([0, 0, 1])],
  belt: BELT.z,
  counter: COUNTER,
  done: DONE,
  lane: LANE,
  lift: MACHINE.lift,
  machine: MACHINE.x,
  orders: ORDERS,
  pile: PILE,
  pileLimit: PILE_LIMIT,
  sheets: SHEETS,
  thickness: SHEET.thickness,
  tray: { x: TRAY.x, y: TRAY.y },
  view,
};
