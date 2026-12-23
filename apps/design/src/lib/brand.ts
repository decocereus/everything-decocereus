import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(
  join(process.cwd(), "../../.agents/skills/decocereus-design/brand.css"),
  "utf8"
);

/** Reads a color from brand.css, so the page always shows the real value. */
function hex(token: string) {
  const value = css.match(new RegExp(`--${token}: (#[0-9a-f]+);`))?.[1];
  if (!value) {
    throw new Error(`brand.css has no --${token}`);
  }
  return value;
}

const swatch = (token: string, name: string, use: string, text: string) => ({
  hex: hex(token),
  name,
  text,
  token,
  use,
});

export const COLORS = [
  swatch(
    "blue",
    "Cobalt",
    "The first screen, one feature band, links",
    "paper"
  ),
  swatch("paper", "Paper", "The default page", "ink"),
  swatch("milk", "Milk", "Every other section, cards and tools", "ink"),
  swatch("ink", "Ink", "Text, outlines and hard shadows", "paper"),
  swatch("accent", "Orange", "A mark on the page, never a text color", "ink"),
  swatch("sky", "Sky", "Drawings only", "ink"),
];

export const TYPE = [
  {
    role: "First screen",
    sample: "You already run.",
    size: "clamp(38px, 4.65vw, 80px)",
    spec: "38 to 80px · 560 · -0.061em",
    tracking: "-0.061em",
    weight: 560,
  },
  {
    role: "Section heading",
    sample: "Three ways I can help.",
    size: "clamp(34px, 4.4vw, 72px)",
    spec: "34 to 72px · 555 · -0.057em",
    tracking: "-0.057em",
    weight: 555,
  },
  {
    role: "Item heading",
    sample: "Your team does it by hand",
    size: "clamp(24px, 2.05vw, 34px)",
    spec: "24 to 34px · 560 · -0.05em",
    tracking: "-0.05em",
    weight: 560,
  },
  {
    role: "Body",
    sample: "I find the job that costs you the most time.",
    size: "clamp(17px, 1.38vw, 21px)",
    spec: "17 to 21px · 400 · -0.022em",
    tracking: "-0.022em",
    weight: 400,
  },
] as const;

export const VOICE = [
  {
    no: "Unlock seamless AI transformation.",
    why: "Say the plain thing",
    yes: "I build AI into the business you already run.",
  },
  {
    no: "Intelligent workflow solutions.",
    why: "Name the real job",
    yes: "Orders, invoices, bookings and customer emails.",
  },
  {
    no: "Fully autonomous agents.",
    why: "Say what it won’t do",
    yes: "It asks a person when it isn’t sure.",
  },
  {
    no: "Get started today!",
    why: "Buttons name the action",
    yes: "Book a call",
  },
] as const;

const REPO =
  "https://github.com/decocereus/everything-decocereus/blob/main/.agents/skills/decocereus-design";
export const FILES = [
  { href: `${REPO}/SKILL.md`, label: "Rules" },
  { href: `${REPO}/brand.css`, label: "CSS" },
  { href: `${REPO}/kit/model.mjs`, label: "Drawing kit" },
  { href: `${REPO}/references/voice.md`, label: "Voice" },
] as const;
