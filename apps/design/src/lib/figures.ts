import {
  box,
  figure,
  machine,
  papers,
  plinth,
} from "../../../../.agents/skills/decocereus-design/kit/model.mjs";

const DEPTH = 190;
/** The corners a drawing has to fit: its plinth and the top of whatever stands on it. */
const bounds = (width: number, height = DEPTH) => [
  [0, 0, height],
  [0, DEPTH, -44],
  [width, 0, 0],
  [width, DEPTH, -44],
];

const BLOCKS = ["orange", "white", "sky", "cream", "navy"] as const;

// The first figure carries the shading pattern. The rest of the page reuses it.
export const HERO = figure({
  body: [
    plinth({ d: DEPTH, w: 860 }),
    papers({ count: 9, x: 40, y: 44 }),
    machine({ x: 214, y: 36 }),
    ...BLOCKS.map((material, i) =>
      box({ d: 84, h: 108 - i * 17, material, w: 72, x: 404 + i * 86, y: 54 })
    ),
  ].join(""),
  bounds: bounds(860, 200),
  label:
    "The small machine takes a pile of paper and turns out five building blocks in the brand colors.",
});

const scene = (label: string, material: string, body: string, height = DEPTH) =>
  figure({
    body: plinth({ d: DEPTH, material, w: 240 }) + body,
    bounds: bounds(240, height),
    defs: "",
    label,
  });

export const CAST = [
  {
    art: scene(
      "A pile of paper with lines on it.",
      "sky",
      papers({ count: 8, x: 66, y: 44 })
    ),
    body: "Paper with lines is a job nobody has done yet.",
    title: "Work waiting",
  },
  {
    art: scene(
      "The machine smiling, with a ticked receipt.",
      "blue",
      machine({ x: 60, y: 36 })
    ),
    body: "The reels turn and a receipt comes out with an orange tick.",
    title: "Work done",
  },
  {
    art: scene(
      "The machine frowning, with no receipt.",
      "orange",
      machine({ mood: "asking", receipt: false, x: 60, y: 36 })
    ),
    body: "It stops, frowns and asks. A person always decides the odd case.",
    title: "It isn’t sure",
  },
];

export const WAITING = scene(
  "The machine, waiting.",
  "sky",
  machine({ receipt: false, x: 60, y: 36 }),
  140
);
