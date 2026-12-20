# AGENTS.md

The private Outreach Monitor at outreach.decocereus.com. It shows which prospects opened, engaged with and booked from their agents.decocereus.com dispatch pages. Read `DESIGN.md` for the interface. Follow the root `AGENTS.md` too.

- Data lives in Convex (`convex/`). `apps/agency` posts events to the HTTP action `POST /ingest` with `Authorization: Bearer <OUTREACH_INGEST_SECRET>`; keep `convex/ingest.ts` in step with `apps/agency/src/lib/outreach-server.ts`.
- One password unlocks the app. `src/proxy.ts` gates every route, `src/app/page.tsx` checks the session again, and every public Convex function verifies the short-lived token that the page mints (`src/lib/auth.ts` signs, `convex/auth.ts` verifies). Never add a Convex query or mutation without `assertAuthToken`.
- Funnel, stage and link math is pure and lives in `src/lib/funnel.ts`. Run `pnpm --filter outreach test` after changing it, `convex/auth.ts` or `convex/ingest.ts`.
- `convex/_generated/` comes from `pnpm --filter outreach convex:dev`. Commit it after schema or function changes.
- Env vars (Vercel): `OUTREACH_PASSWORD`, `OUTREACH_AUTH_SECRET`, `NEXT_PUBLIC_CONVEX_URL`. Convex: `OUTREACH_AUTH_SECRET` (same value), `OUTREACH_INGEST_SECRET` (shared with `apps/agency`), `OUTREACH_AGENT_TOKEN` (bearer token for the Agent API under `/api`; agents read it from `~/.config/decocereus-outreach/config.json`, never the browser).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
