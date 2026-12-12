# Decocereus

The source for [decocereus.com](https://www.decocereus.com), Amartya Singh's
personal portfolio.

![Decocereus portfolio preview](./public/opengraph-image.png)

The site is a compact, responsive profile with interactive link previews, a
music player, notes on current projects, agent usage, a GitHub contribution
graph, and a downloadable résumé.

## Stack

- Next.js 16 App Router and React 19
- TypeScript 7
- Tailwind CSS 4
- Base UI-backed shadcn components
- Ultracite, Biome, and React Doctor for code quality

The factual source behind the portfolio is maintained in
[docs/about-amartya.md](../../docs/about-amartya.md).

## Development

This app lives in the repository's pnpm workspace, which uses pnpm 11 and
requires Node.js 22.13 or newer. From the repository root:

```bash
pnpm install
pnpm --filter portfolio dev
```

Open [http://localhost:3000](http://localhost:3000).

The site works without environment variables. GitHub contribution data is fetched
on the Next.js server from the public profile calendar, without an access token.

## Content and data

Portfolio copy and links live in [`src/lib/constants.ts`](./src/lib/constants.ts).
The factual source behind that copy is maintained in
[`docs/about-amartya.md`](../../docs/about-amartya.md); do not strengthen claims
when adapting it.

GitHub contributions use Next.js's one-hour fetch cache. The next visit after
expiry triggers revalidation, so this does not require a cron job or a rebuild.
There is no bundled GitHub snapshot. If data cannot be loaded or parsed, the
section shows an unavailable message and a profile link. The parser reads GitHub's
public HTML calendar, not a versioned API; changes to that markup may require an
update. Only publicly visible contribution activity is included.

"On my desk" and "Agent usage" come from one public JSON file on Vercel Blob,
cached for an hour. A scheduled T3 Code agent refreshes it daily by following
[`automation/README.md`](./automation/README.md). Only the projects in
[`automation/projects.json`](./automation/projects.json) can appear. Usage covers
every provider T3 Code tracks on this Mac over the last 90 days, and the file
holds totals only. If it cannot be loaded, the page uses
[`src/lib/portfolio-feed-fallback.json`](./src/lib/portfolio-feed-fallback.json).

Publishing needs T3 Code running and `BLOB_READ_WRITE_TOKEN` in the main
checkout's `apps/portfolio/.env.local`. Run
the tests with:

```bash
node --test scripts/test-*.mjs
```

## Checks

Run these from this directory, or from the root to check every app.

```bash
pnpm typecheck
pnpm check
pnpm react:doctor
pnpm build
```

`pnpm check` runs Ultracite with its type-aware Biome, React, and Next.js
presets. Use `pnpm fix` for safe autofixes, and run `pnpm ultracite:doctor` from the
root to verify the tooling setup. `pnpm react:doctor` runs React Doctor without telemetry or
supply-chain scanning.

## Structure

```text
src/app/          App Router pages, metadata, and global styles
src/components/   Portfolio sections and interactions
src/lib/          Content, types, and shared utilities
public/           Static images and assets
scripts/          Portfolio feed publisher and tests
automation/       Instructions and approved projects for the scheduled agent
```

Read [AGENTS.md](./AGENTS.md) before making structural or design changes.
