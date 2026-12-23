---
name: decocereus-design
description: The decocereus brand for every app in this repository. Colors, type, layout, components, the illustrated café and its small machine, motion, and how the copy sounds. Use before designing or restyling any page, screen, email, social image or illustration for decocereus, before writing public copy, and when reviewing UI for consistency.
---

# decocereus design

Warm paper, solid cobalt, one orange stroke, and small well-made objects drawn with a heavy navy line. It should feel like a good shop run by one careful person.

The reference is `references/home.jpg`. Look at it first. When a rule and that picture disagree, the picture wins, and the rule needs fixing.

- `brand.css`: tokens and shared primitives. Import it. Don't retype the values.
- `brand-dark.css`: the same tokens at night. Import it after `brand.css`, only in an app with a light and dark switch. It applies under `[data-theme="dark"]`.
- `references/illustration.md` and `kit/`: read before drawing anything.
- `references/voice.md`: read before writing public copy.

## How loud each product is

| | Front of house | Back of house |
| --- | --- | --- |
| Where | Agency site, pitch pages, social images | Outreach, draw and other tools |
| Page color | Cobalt hero, then paper and milk, one orange closing band | Milk. Paper for side areas |
| Cobalt | Whole sections | Primary action, selection and links only |
| Orange | Underlines, selection, the closing band | Focus ring, plus one thing that needs attention |
| Headings | Display size with the orange stroke | 16 to 24px, no stroke |
| Illustration | One main scene and a figure per idea | The machine or the cat, only on sign-in, empty, waiting and error screens |
| Outlines | 1.5px navy, hard shadow on the selected item | 1px `--rule`. Navy outline on buttons and dialogs |

The portfolio is Amartya's personal site. It shares the mark, colors, type and drawing style. It doesn't sell the agency, so its scene is a desk at home, not the café. The things on the desk are the controls: the lamp is the light and dark switch, and the record player, books and cat open what they are.

Every app here uses this brand. How each one takes it on:

| App | Import | Its drawing |
| --- | --- | --- |
| `agency`, `design` | `brand.css` | The café, `apps/agency/drawings` |
| `portfolio` | `brand.css`, `brand-dark.css` | The desk, `apps/portfolio/drawings/desk.mjs` |
| `draw` | `brand.css`, `brand-dark.css`. Excalidraw's own colors are mapped to the tokens | A whiteboard, `apps/draw/drawings/whiteboard.mjs` |
| `outreach` | `brand.css` in a layer below its Tailwind components | An outbox, `apps/outreach/drawings/outbox.mjs` |

A new tool gets one drawing: the machine beside the object that tool is about. Run `pnpm draw` in the app to redraw it.

## Color

| Token | Use |
| --- | --- |
| `--paper` `#fff9e9` | Default page. Text on cobalt |
| `--milk` `#fffdf6` | Every other section, cards, tool canvas |
| `--blue` `#2344d5` | Hero, one feature band, actions |
| `--accent` `#ff793b` | A mark you make on the page, not a text color |
| `--ink` `#101d4c` | Text, outlines, hard shadows |
| `--muted` `#48506c` | Supporting text on paper or milk |

- Contrast: paper on blue is 7.0, muted on paper 7.6, ink on orange 6.2. Orange text on paper, paper text on orange and orange text on blue all fail at 2.8 or less. On orange, always write in ink.
- One cobalt band and one orange band per page after the hero. Never put them next to each other.
- No gradients, no glass, no gray shadows. A shadow is solid navy, offset, with no blur.
- Status colors (`--ok`, `--warn`, `--bad`) are for tools. Pair each with a word or an icon.
- `--link`, `--raised`, `--on-blue` and `--on-accent` exist so one rule works day and night. Use `--link` for links, `--raised` for inputs and the selected card, and the `--on-` pair for text on cobalt and orange.
- At night the page is deep navy, text and outlines are cream, and links are sky. Cobalt and orange don't change. Drawings keep their colors.

## Type

Geist for everything. Geist Mono for figures, times and labels printed on objects.

| Role | Size | Weight | Tracking | Line height |
| --- | --- | --- | --- | --- |
| Hero | `clamp(36px, 4.1vw, 70px)`, phones `clamp(29px, 8.6vw, 46px)` | 560 | -0.061em | 1.035 |
| Section heading | `clamp(36px, 3.7vw, 60px)`, smaller on phones | 555 | -0.057em | 1.035 |
| Item heading | `clamp(24px, 2.05vw, 34px)` | 560 | -0.05em | 1.08 |
| Body | `clamp(17px, 1.38vw, 21px)` | 400 | -0.022em | 1.5 |
| Tool text | 14 to 16px | 400 to 580 | -0.01em | 1.4 |

Sentence case. Headings on the front of house end with a full stop. Each has one phrase in `.underline-stroke`, usually the last two or three words, and never a single small word. No small label above a heading.

## Layout

- Content is 1210px wide at most. Side gutters are `clamp(24px, 5vw, 94px)`. Sections breathe at `clamp(64px, 7.85vw, 136px)` top and bottom.
- Center the hero. Left-align everything after it.
- The hero must work in five seconds: what we do, for whom, who does it, and one button. All four sit above the fold on a 390 × 844 phone.
- The hero scene is a small model with cobalt around it. It never fills the screen or competes with the headline.
- One figure per section, standing directly on the page. Don't put figures in frames or cards.
- Sections alternate paper and milk with a 1px rule between them.
- Header is 54px, 48px on small screens, sticky, with "Book a call" always visible on the agency site.

## Components

- **Button.** `.btn`: paper fill, navy outline, solid navy edge underneath. It presses down. One primary button per view. In tools use `.btn.small`, with `.btn.primary` (cobalt) for the main action and `.btn.quiet` (no edge) for the rest.
- **Header link.** Text and an arrow with the orange stroke below it.
- **Card.** An outline. Only the selected card gets the hard shadow, so the shadow always means "selected".
- **Chip.** Outlined pill. Orange fill when active.
- **Questions.** A ruled list on the left, the answer on the right. Cobalt marks the open one.
- **Mark.** The "d" with an orange dot (`apps/agency/src/components/brand.tsx`). The dot stays orange on every background.

In React, build these on the shadcn and Base UI components already in the app. The brand changes how they look, not how they behave.

## Motion

- Motion shows work happening: paper moves, reels turn, a tick appears. Nothing fades in just because it scrolled into view.
- The hero plays by itself once and settles into a calm loop. It never takes over scrolling and no text waits for it.
- Presses take 140ms, selections 200ms, both with `--out`. Things with weight land with one small bounce.
- Pause anything offscreen. With reduced motion, show the finished state.

## Before you finish

1. Look at it at 1440, 820 and 390 wide, and in reduced motion.
2. Hide everything except the first screen. Can a stranger say what it is and what to do next?
3. Count: one stroke per heading, one primary button, no orange text.
4. Zoom into the drawing to 400%. Lines end on something and the shaded side is on the right.
5. Put it beside `references/home.jpg`. It should look like the same shop.

## Changing the brand

The brand will keep changing. Change it here first, in the same commit as the design that needs it: the value in `brand.css`, the rule in this file, and `references/home.jpg` if the look moved. Don't keep a second copy of these rules in an app. An app's `DESIGN.md` holds only what is particular to that app.
