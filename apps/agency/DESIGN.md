---
name: decocereus agents
description: Daybreak Café, an illustrated story about the work behind a small business.
colors:
  blue: "#2344d5"
  paper: "#fff9e9"
  milk: "#fffdf6"
  ink: "#101d4c"
  muted: "#48506c"
  accent: "#ff793b"
typography:
  display:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "clamp(38px, 4.65vw, 80px)"
    fontWeight: 560
    lineHeight: 1.035
    letterSpacing: "-0.061em"
  body:
    fontFamily: "Geist, Arial, sans-serif"
    fontWeight: 400
  data:
    fontFamily: "Geist Mono, monospace"
---

# Daybreak Café

The hero opens on a shop owner, two teammates, a creator and a freelancer. Each has a job that keeps interrupting their day. Follow one table closely enough to see what Amartya does and what the client decides. The rest of the café stays active.

## Layout and illustration

- Cream type on cobalt carries the story. The orange stroke underlines one phrase per heading. Use navy on warm paper for the practical sections. Keep orange for emphasis and focus rings.
- The header keeps booking and direct links to examples, process, founder and FAQ available throughout. A skip link goes straight to the examples.
- Use the same characters in the scene and business tabs. Keep dark outlines, halftone shadows and the small machines consistent across drawings. The “d” mark with an orange dot also identifies the site in browser tabs.
- The four example panels and FAQ answers share grid cells. Keep inactive panels mounted and inert so the tallest panel reserves space. Include an exception in every example and a text explanation of what happens.
- Use Geist Mono for figures and the machine display. The order machine’s orange switch compares manual and automatic handling. Its three scenarios share one order.

## Motion

Version A uses nine weighted chapters. Native page scroll advances the story over 2.55 times the viewport height, using a reference height between 520 and 1150 pixels. The stage then scrolls away. Keep scroll reversible and let a fast pass jump directly to the current chapter.

The café fills the width on desktop. On phones, the camera follows the story and visitors can swipe across the room. Short landscape screens put the copy beside the scene. Check the shop, team, creator and freelancer at both ends of a swipe.

Honor the visitor’s system preference for reduced motion. Keep captions and changes in the work visible when camera movement and gestures stop. Pause loops outside the viewport.

## Editing

- `src/assets/cafe.svg` holds the scene. The server inlines local drawings so CSS can target individual groups. Keep SVG IDs unique across the page, including gradients, patterns and use references.
- `src/components/timeline.ts` maps scroll progress to chapter, camera and light. `cafe-motion.ts` measures the viewport and applies changes on animation frames. Run `node --test tests/timeline.test.mjs` from this app to check pacing and scene changes.
- `src/app/globals.css` sets type, colors and layout. The component stylesheets separate character gestures, chapter visibility and the sections after the story.
- Update the two static cards and matching alt text when the headline or illustration changes. The Open Graph card is 1200 × 630 and the X card is 1200 × 600. Both use the closing café scene. Keep `icon.svg`, `favicon.ico` and the 180 × 180 Apple touch icon in sync with the header mark.
