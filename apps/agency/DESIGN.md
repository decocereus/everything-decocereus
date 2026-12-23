# Agency site design

The brand lives in `.agents/skills/decocereus-design`: colors, type, parts, drawing rules and voice. Read it first. This file covers only what is particular to this site.

## The café

The hero is one counter seen as a model. Work arrives on the left, the machine checks it, and finished work leaves on the right. It plays by itself:

1. **Busy.** Orders arrive faster than the team clears them.
2. **Install.** At 0.7 seconds the machine is lowered in. The pile clears.
3. **Calm.** From 5.2 seconds it keeps up. Now and then the cat rides the belt. The machine stops, says “That’s not an order.” and the cat ends up in the “Needs you” tray.

The whole shop stays in view, small, with cobalt around it. Don’t zoom in or let it fill the screen: the words come first. The words never wait for the café, and the café never takes over scrolling. It pauses offscreen. With reduced motion it shows the finished picture.

Phones crop the ends of the counter and center the machine. Short landscape screens put the words beside the café.

## Drawings

- `drawings/` holds the source. Run `pnpm draw` after a change. It writes the SVGs in `src/assets` and the measurements in `src/components/model.json`. Commit both.
- `drawings/cafe.svg` holds the people, the room and the props. `cafe-parts.mjs` splits it, and `cafe.mjs` stands the parts up along the counter.
- The server puts each SVG in the page so CSS can move its groups. Keep SVG IDs unique across the page.

## Code

- `cafe-work.ts` decides what happens on the counter. It is plain numbers with no page, so `node --test tests/*.test.mjs` can run it.
- `cafe-motion.ts` paints those numbers onto the drawing and frames the view.
- `figures.tsx` runs the smaller figures further down the page.
- `hero.css` styles the first screen and `sections.css` everything after it. `cafe.css` and `gestures.css` hold the characters’ moods.
- The prospect demos in `src/app/(dispatch)` share `globals.css`, `cafe.css` and `gestures.css`. Compare one before and after changing those files.

## Share images

Update `opengraph-image.png` (1200 × 630), `twitter-image.png` (1200 × 600) and their alt text when the headline or the café changes. Keep `icon.svg`, `favicon.ico` and the 180 × 180 Apple touch icon in sync with the header mark.
