# AGENTS.md

The portfolio at [decocereus.com](https://www.decocereus.com). Follow the root `AGENTS.md` too.

- Keep portfolio content in `src/lib/constants.ts`.
- Use the brand tokens in `.agents/skills/decocereus-design`. The day and night switch sets `data-theme` on `<html>` (`src/lib/theme.ts`).
- `drawings/desk.mjs` draws the desk and writes where its buttons go. Run `pnpm draw` after editing it. Don't edit `src/assets/desk.svg` or `desk-spots.json` by hand.
- The share images in `public/` are the first screen at 1200 × 630, with the name and the desk only. Retake them if the desk changes.
- Do not invent or rewrite portfolio claims. The factual source is `docs/about-amartya.md` at the repository root.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
