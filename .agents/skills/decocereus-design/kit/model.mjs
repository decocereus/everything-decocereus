// The decocereus drawing style: flat three-tone solids, halftone on the shaded side, one heavy navy outline.
// x runs right along the object, +y comes toward the viewer, z is up. Every figure uses this camera.
import {
  cylinder as cylinderOf,
  haloOf,
  iso,
  pathOf,
  sideMatrix,
  slabOf,
  topMatrix,
} from "./iso-kit.mjs";

export const CAMERA = { azimuth: 78, elevation: 25, origin: [0, 0], scale: 1 };
export const INK = "#111e53";
export const CREAM = "#fff7df";
export const WHITE = "#fffef6";
export const BLUE = "#2344d5";
export const MID = "#668cf3";
export const SKY = "#a6c7ff";
export const ORANGE = "#ff7738";
// [top, front, shaded side]
export const MATERIAL = {
  blue: ["#3f60ea", BLUE, "#182f9c"],
  cream: [WHITE, CREAM, "#e9dcb6"],
  navy: ["#24357c", INK, "#0b1439"],
  orange: ["#ff9b58", ORANGE, "#d9541a"],
  sky: ["#c4daff", SKY, MID],
  white: ["#ffffff", WHITE, "#d9dfee"],
};

const round = (n) => Number(n.toFixed(1));
export const at = (point) => iso(point, CAMERA);
export const line = (points, width = 2.4, color = INK) =>
  `<path d="${pathOf(points.map(at))}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
export const flat = (points, fill, extra = "") =>
  `<path d="${pathOf(points.map(at), true)}" fill="${fill}" stroke="none" ${extra}/>`;

// Art on an upright face looking at the viewer. Local x is world x; local y is down, with 0 at the floor.
export const face = (y, art) =>
  `<g transform="${sideMatrix([0, y], 0, CAMERA, "left")}">${art}</g>`;
// Art lying on a horizontal surface, centred on (x, y).
export const onTop = (x, y, z, art) =>
  `<g transform="${topMatrix([x, y], z, CAMERA, "x")}">${art}</g>`;

// A rounded box. `plain` drops the halftone, for thin or small parts. `material` is a name above or three tones.
export const box = ({
  x,
  y,
  z = 0,
  w,
  d,
  h,
  r = 6,
  material = "cream",
  plain = false,
  stroke = 3.25,
}) => {
  const [top, front, side] = MATERIAL[material] ?? material;
  const slab = slabOf({ d, r, w, x, y }, z, h, CAMERA, r > 12 ? 10 : 4);
  const right = x + w;
  const back = y + r;
  const near = y + d - r;
  const edge =
    r > 8
      ? // From the last visible bit of the back corner round to the front.
        [-0.21, 0, 0, 0.3, 0.62].map((t, i) => [
          right - r + r * Math.cos(t),
          (i < 2 ? back : near) + r * Math.sin(t),
        ])
      : [
          [right, back],
          [right, y + d - r * 0.4],
        ];
  const shaded = [
    ...edge.map((p) => [...p, z]),
    ...edge.toReversed().map((p) => [...p, z + h]),
  ];
  return [
    `<path d="${slab.fill}" fill="${front}" stroke="none"/>`,
    flat(shaded, side),
    plain ? "" : flat(shaded, "url(#dc-shade)", 'opacity=".5"'),
    `<path d="${slab.top}" fill="${top}" stroke-width="${stroke * 0.8}"/>`,
    `<path d="${slab.outline}" fill="none" stroke-width="${stroke}"/>`,
  ].join("");
};

// An upright round part: a knob, a pot, a foot.
export const cylinder = ({ x, y, z = 0, r, h, material = "cream" }) => {
  const [top, front] = MATERIAL[material];
  const part = cylinderOf(x, y, r, z, h, CAMERA, 30);
  return `<path d="${part.fill}" fill="${front}" stroke="none"/><path d="${part.top}" fill="${top}" stroke-width="2.4"/><path d="${part.outline}" fill="none" stroke-width="3"/>`;
};

// A soft shadow on the page, for an object that stands without a plinth.
export const shadow = ({ x, y, w, d }) =>
  onTop(
    x + w / 2,
    y + d / 2,
    0,
    `<rect x="${-w / 2 - 8}" y="${-d / 2}" width="${w + 26}" height="${d + 22}" rx="16" fill="${INK}" opacity=".28" stroke="none"/>`
  );

// The base every standalone object stands on, with its soft shadow.
export const plinth = ({ w, d, material = "sky" }) =>
  `<path d="${haloOf({ d: d + 34, r: 22, w: w + 26, x: -12, y: -10 }, -44, 14, CAMERA)}" fill="${INK}" opacity=".1" stroke="none"/>${box({ d, h: 34, material, r: 18, w, x: 0, y: 0, z: -34 })}`;

// ---- the machine
const spoke = (angle) =>
  `<path d="M0-19V-9" stroke="${CREAM}" stroke-width="4.6" transform="rotate(${angle})"/>`;
// Spin `.reel` with CSS while the machine works; pause it when the machine stops to ask.
const reel = (x) =>
  `<circle cx="${x}" cy="-50" r="23" fill="${BLUE}" stroke-width="2.8"/><g transform="translate(${x} -50)"><g class="reel">${[0, 60, 120, 180, 240, 300].map(spoke).join("")}<circle r="7.5" fill="${ORANGE}" stroke-width="2.4"/></g></g>`;
export const MOUTH = {
  asking: "M-18-10Q0-22 18-10",
  working: "M-26-17Q0-5 26-17",
};
export const machineFace = (mood = "working") =>
  `${reel(-31)}${reel(31)}<path class="mouth" d="${MOUTH[mood]}" fill="none" stroke-width="4.8"/>`;
const RECEIPT = `<path d="M-34 6V-66l7-7 7 7 7-7 7 7 7-7 7 7 7-7 7 7 6-6V6Z" fill="${WHITE}" stroke-width="2.8"/><path d="M-22-50H6M-22-37H0M-22-24H-6" fill="none" stroke-width="2.6"/><path d="M10-36l7 7 13-16" fill="none" stroke="${ORANGE}" stroke-width="6"/>`;

// 150 wide, 118 deep, 118 tall. A receipt with a tick means the work is done.
export const machine = ({ x, y, z = 0, mood = "working", receipt = true }) => {
  const cx = x + 75;
  const slotY = y + 56;
  const lid = z + 118;
  const slot = [
    [cx - 40, slotY - 8, lid],
    [cx + 40, slotY - 8, lid],
    [cx + 40, slotY + 8, lid],
    [cx - 40, slotY + 8, lid],
  ];
  return [
    box({
      d: 104,
      h: 14,
      material: "navy",
      r: 4,
      w: 130,
      x: x + 10,
      y: y + 10,
      z,
    }),
    box({ d: 118, h: 106, r: 14, w: 150, x, y, z: z + 12 }),
    face(
      y + 118,
      `<g transform="translate(${cx} ${-z - 20})">${machineFace(mood)}</g>`
    ),
    flat(slot, INK),
    receipt
      ? face(
          slotY,
          `<g transform="translate(${cx + 4} ${-lid})">${RECEIPT}</g>`
        )
      : "",
  ].join("");
};

// Loose paperwork, slightly out of line. The lines on the top sheet mean nobody has done it yet.
const NUDGE = [0, 5, -4, 3, -6, 2, 7, -3, 4, -2];
export const papers = ({ x, y, z = 0, count = 8 }) =>
  Array.from({ length: count }, (_, i) =>
    box({
      d: 84,
      h: 11,
      material: "white",
      plain: true,
      r: 4,
      stroke: 2.6,
      w: 112,
      x: x + NUDGE[i % 10],
      y: y + NUDGE[(i + 4) % 10] * 0.6,
      z: z + i * 13,
    })
  ).join("") +
  onTop(
    x + 56 + NUDGE[(count - 1) % 10],
    y + 42,
    z + count * 13 - 2,
    '<path d="M-38-20H10M-38-4H26M-38 12H-4" fill="none" stroke-width="3"/>'
  );

// The halftone every shaded side uses. Put it on a page once.
export const HALFTONE = `<pattern id="dc-shade" width="5" height="5" patternUnits="userSpaceOnUse"><g fill="${INK}" stroke="none"><circle cx="1" cy="1" r=".85"/><circle cx="3.5" cy="3.5" r=".85"/></g></pattern>`;

// Wrap a drawing. `bounds` are world points that must fit; `label` says what the picture shows.
// Pass `defs: ""` when another drawing on the page already carries the halftone.
export const figure = ({
  bounds,
  label,
  body,
  pad = 16,
  className = "",
  defs = HALFTONE,
}) => {
  const points = bounds.map(at);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs) - pad;
  const top = Math.min(...ys) - pad;
  const view = [
    left,
    top,
    Math.max(...xs) + pad - left,
    Math.max(...ys) + pad - top,
  ].map(round);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${className}" viewBox="${view.join(" ")}" fill="${CREAM}" stroke="${INK}" stroke-width="3.25" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}">${defs && `<defs>${defs}</defs>`}${body}</svg>`;
};
