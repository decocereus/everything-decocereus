import { httpRouter } from "convex/server";
import { ConvexError } from "convex/values";
import { OUTREACH_STATUSES } from "../src/lib/funnel.ts";
import { internal } from "./_generated/api.js";
import { type ActionCtx, httpAction } from "./_generated/server.js";
import { bearerMatches, verifyAgentBearer } from "./auth.ts";
import { parseIngest } from "./ingest.ts";
import { parseProspect, parseUpsert } from "./prospects.ts";

const http = httpRouter();

http.route({
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.OUTREACH_INGEST_SECRET;
    if (!secret) {
      return Response.json({ ok: false }, { status: 500 });
    }
    if (!bearerMatches(request.headers.get("authorization"), secret)) {
      return Response.json({ ok: false }, { status: 401 });
    }
    const event = parseIngest(await request.json().catch(() => null));
    if (!event) {
      return Response.json({ ok: false }, { status: 400 });
    }
    await ctx.runMutation(internal.outreach.recordIngestedEvent, event);
    return Response.json({ ok: true });
  }),
  method: "POST",
  path: "/ingest",
});

// Agent control plane: every /api route needs Authorization: Bearer <OUTREACH_AGENT_TOKEN>.

function fail(status: number, error: string) {
  return Response.json({ error, ok: false }, { status });
}

function agentRoute(
  handler: (ctx: ActionCtx, request: Request, url: URL) => Promise<Response>
) {
  return httpAction(async (ctx, request) => {
    const auth = verifyAgentBearer(request);
    if (auth === "unset") {
      return fail(500, "OUTREACH_AGENT_TOKEN is not configured");
    }
    if (auth === "denied") {
      return fail(401, "unauthorized");
    }
    try {
      return await handler(ctx, request, new URL(request.url));
    } catch (error) {
      // Validation that needs the database (firmName to create) throws and rolls the write back.
      if (error instanceof ConvexError && typeof error.data === "string") {
        return fail(400, error.data);
      }
      throw error;
    }
  });
}

function flag(url: URL, name: string) {
  return url.searchParams.get(name) === "1";
}

http.route({
  handler: agentRoute(async (ctx, _request, url) => {
    const raw = url.searchParams.get("status");
    const status = OUTREACH_STATUSES.find((item) => item === raw);
    if (raw !== null && !status) {
      return fail(400, `status: one of ${OUTREACH_STATUSES.join(", ")}`);
    }
    const prospects = await ctx.runQuery(internal.agent.listProspects, {
      status,
    });
    return Response.json({ count: prospects.length, ok: true, prospects });
  }),
  method: "GET",
  path: "/api/prospects",
});

http.route({
  handler: agentRoute(async (ctx, request) => {
    const parsed = parseUpsert(await request.json().catch(() => null));
    if (!parsed.ok) {
      return fail(400, parsed.error);
    }
    const result = await ctx.runMutation(
      internal.agent.upsertProspects,
      parsed.value
    );
    return Response.json({ ok: true, ...result });
  }),
  method: "POST",
  path: "/api/prospects/upsert",
});

http.route({
  handler: agentRoute(async (ctx, request) => {
    const parsed = parseProspect(await request.json().catch(() => null), {
      clearable: true,
    });
    if (!parsed.ok) {
      return fail(400, parsed.error);
    }
    const prospect = await ctx.runMutation(
      internal.agent.patchProspectFields,
      parsed.value
    );
    return prospect
      ? Response.json({ ok: true, prospect })
      : fail(404, "prospect not found");
  }),
  method: "PATCH",
  path: "/api/prospects",
});

http.route({
  handler: agentRoute(async (ctx, _request, url) => {
    const bookings = await ctx.runQuery(internal.agent.listBookings, {
      includeTest: flag(url, "includeTest"),
      upcoming: flag(url, "upcoming"),
    });
    return Response.json({ bookings, ok: true });
  }),
  method: "GET",
  path: "/api/bookings",
});

http.route({
  handler: agentRoute(async (ctx, _request, url) => {
    const raw = url.searchParams.get("since");
    const since = raw === null ? undefined : Number(raw);
    if (since !== undefined && !(Number.isFinite(since) && since >= 0)) {
      return fail(400, "since: must be epoch milliseconds");
    }
    const summary = await ctx.runQuery(internal.agent.summary, { since });
    return Response.json({ ok: true, ...summary });
  }),
  method: "GET",
  path: "/api/summary",
});

export default http;
