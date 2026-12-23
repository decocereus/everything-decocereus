// What Amartya has built, one object each. Drawn for the cobalt About section.
import {
  BLUE,
  box,
  CREAM,
  cylinder,
  face,
  figure,
  flat,
  INK,
  line,
  ORANGE,
  onTop,
  SKY,
  shadow,
  WHITE,
} from "./kit.mjs";

const bounds = [
  [0, 0, 150],
  [0, 100, 0],
  [170, 0, 100],
  [170, 100, 0],
];
const draw = (label, body) =>
  figure({ body, bounds, className: "past", defs: "", label, pad: 10 });

const suitcase = draw(
  "An orange suitcase with a baggage tag.",
  [
    shadow({ d: 56, w: 142, x: 14, y: 22 }),
    ...[34, 122].map((x) =>
      box({ d: 14, h: 9, material: "navy", plain: true, r: 3, w: 16, x, y: 56 })
    ),
    face(
      48,
      `<path d="M58-118v-16q0-8 8-8h38q8 0 8 8v16" fill="none" stroke-width="13"/><path d="M58-118v-16q0-8 8-8h38q8 0 8 8v16" fill="none" stroke="${SKY}" stroke-width="6.5"/>`
    ),
    box({
      d: 54,
      h: 108,
      material: "orange",
      r: 12,
      w: 142,
      x: 14,
      y: 22,
      z: 8,
    }),
    face(
      76,
      `<path d="M44-114V-10M126-114V-10" fill="none" stroke-width="3"/><g transform="translate(86 -62)"><circle r="21" fill="${CREAM}" stroke-width="2.8"/><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(52) scale(1.35) translate(-11.5 -12)" fill="${BLUE}" stroke="none"/></g>`
    ),
    face(
      78,
      `<path d="M104-128q14 4 14 18" fill="none" stroke-width="2.8"/><g transform="translate(119 -110) rotate(9)"><path d="M-12 0 0-9 12 0V38H-12Z" fill="${WHITE}" stroke-width="2.8"/><path d="M-6 9v19M-1 9v19M3 9v19M7 9v19" stroke-width="2"/></g>`
    ),
  ].join("")
);

const bell = draw(
  "A hotel desk bell beside a room key.",
  [
    shadow({ d: 74, w: 150, x: 10, y: 16 }),
    box({ d: 72, h: 14, material: "navy", r: 10, w: 100, x: 12, y: 16 }),
    face(
      52,
      `<path d="M18-20Q20-86 62-86T106-20Z" fill="${CREAM}"/><path d="M84-78Q104-64 106-20H88Q92-56 84-78Z" fill="url(#dc-shade)" opacity=".55" stroke="none"/><path d="M34-34Q38-62 54-70" fill="none" stroke="#fff" stroke-width="5"/><path d="M14-20H110" stroke-width="7"/>`
    ),
    cylinder({ h: 9, material: "orange", r: 9, x: 62, y: 52, z: 84 }),
    face(
      52,
      `<path d="M26-108 16-118M62-114v-14M98-108l10-10" fill="none" stroke="${CREAM}" stroke-width="4.4"/>`
    ),
    onTop(
      134,
      76,
      1,
      `<g transform="rotate(28) scale(1.15 1.5)"><rect x="-24" y="-12" width="34" height="24" rx="5" fill="${ORANGE}" stroke-width="2.6"/><circle cx="19" r="8" fill="none" stroke-width="7"/><circle cx="19" r="8" fill="none" stroke="${SKY}" stroke-width="3"/></g>`
    ),
    face(
      79,
      `<text x="126" y="3" transform="rotate(7 126 3)" fill="${INK}" stroke="none" font-family="var(--font-geist-mono),monospace" font-size="14" font-weight="650" text-anchor="middle">12</text>`
    ),
  ].join("")
);

const minute = (seconds, radius) => {
  const turn = (seconds / 60) * Math.PI * 2;
  return `${(radius * Math.sin(turn)).toFixed(1)} ${(-radius * Math.cos(turn)).toFixed(1)}`;
};
const dial = Array.from(
  { length: 12 },
  (_, i) => `M${minute(i * 5, i % 3 ? 37 : 34)}L${minute(i * 5, 41)}`
).join("");
const stopwatch = draw(
  "A stopwatch showing fifteen seconds.",
  [
    shadow({ d: 46, w: 116, x: 28, y: 28 }),
    box({ d: 46, h: 16, material: "navy", r: 8, w: 88, x: 42, y: 26 }),
    face(
      40,
      `<g transform="translate(86 -76)"><rect x="-9" y="-70" width="18" height="18" rx="4" fill="${ORANGE}"/><path d="M36-46l10-10" stroke-width="12"/><circle cx="8" cy="1" r="56" fill="#182f9c"/></g>`
    ),
    face(
      58,
      `<g transform="translate(86 -72)"><circle r="56" fill="${SKY}"/><circle r="45" fill="${WHITE}" stroke-width="2.8"/><path d="M0 0V-45A45 45 0 0 1 45 0Z" fill="${ORANGE}" stroke-width="2.4"/><path d="${dial}" fill="none" stroke-width="2.6"/><path d="M-8 0H34" fill="none" stroke-width="5"/><circle r="6" fill="${INK}" stroke="none"/></g>`
    ),
  ].join("")
);

const keys = [0, 1, 2]
  .flatMap((row) =>
    Array.from({ length: 6 }, (_, i) =>
      cylinder({
        h: 5,
        material: row === 2 && i === 5 ? "orange" : "white",
        r: 6,
        x: 34 + i * 19 + row * 3,
        y: 58 + row * 15,
        z: 26 - row * 5,
      })
    )
  )
  .join("");
const typewriter = draw(
  "A small typewriter with a freshly written page.",
  [
    shadow({ d: 84, w: 150, x: 10, y: 14 }),
    box({ d: 34, h: 58, material: "sky", r: 9, w: 146, x: 12, y: 14 }),
    face(
      31,
      `<path d="M42-58V-140h78v82Z" fill="${WHITE}"/><path d="M54-124h42M54-110h54M54-96h34M54-82h50" fill="none" stroke-width="3.2"/>`
    ),
    face(
      32,
      `<path d="M8-60H164" stroke-width="14"/><path d="M8-60H164" stroke="${CREAM}" stroke-width="7.5"/>`
    ),
    box({ d: 58, h: 24, material: "sky", r: 9, w: 150, x: 10, y: 44 }),
    flat(
      [
        [22, 50, 24.5],
        [148, 50, 24.5],
        [148, 94, 24.5],
        [22, 94, 24.5],
      ],
      "#8fb3f8"
    ),
    keys.replaceAll('stroke-width="3"', 'stroke-width="2.2"'),
    line(
      [
        [24, 102, 9],
        [146, 102, 9],
      ],
      2.4
    ),
  ].join("")
);

export const PAST = {
  "past-bell": bell,
  "past-stopwatch": stopwatch,
  "past-suitcase": suitcase,
  "past-typewriter": typewriter,
};
