// Reads and writes behind the agent control plane (/api/* in http.ts).
// Internal only: http.ts checks OUTREACH_AGENT_TOKEN before calling any of these.
import { ConvexError, v } from "convex/values";
import { isOpen, leadBooking } from "../src/lib/bookings.ts";
import {
  computeFunnel,
  OUTREACH_STATUSES,
  progressByFirm,
  stageOf,
  visibleEvents,
} from "../src/lib/funnel.ts";
import type { Doc } from "./_generated/dataModel.js";
import {
  internalMutation,
  internalQuery,
  type QueryCtx,
} from "./_generated/server.js";
import { mergeProspect, newProspect, patchProspect } from "./prospects.ts";
import { outreachStatus, prospectFields } from "./schema.ts";

const RECENT_EVENTS = 20;
const MAX_SINCE_EVENTS = 200;

const prospectInput = v
  .object(prospectFields)
  .omit("createdAt", "updatedAt")
  .partial()
  .extend({ firmSlug: v.string() });

function prospectBySlug(ctx: Pick<QueryCtx, "db">, firmSlug: string) {
  return ctx.db
    .query("prospects")
    .withIndex("by_slug", (q) => q.eq("firmSlug", firmSlug))
    .unique();
}

// Funnel progress reads every event, bots and tests left out, like the console's default view.
async function loadAll(ctx: QueryCtx) {
  const [prospects, events, bookings] = await Promise.all([
    ctx.db.query("prospects").collect(),
    ctx.db.query("events").withIndex("by_occurred_at").order("asc").collect(),
    ctx.db.query("bookings").withIndex("by_start_ms").order("asc").collect(),
  ]);
  const human = visibleEvents(events, true);
  return { bookings, human, progress: progressByFirm(human), prospects };
}

export const listProspects = internalQuery({
  args: { status: v.optional(outreachStatus) },
  handler: async (ctx, { status }) => {
    const { bookings, progress, prospects } = await loadAll(ctx);
    const now = Date.now();
    const standing = bookings.filter(
      (booking) => !booking.isTest && booking.status !== "cancelled"
    );
    return prospects
      .filter((prospect) => !status || prospect.outreachStatus === status)
      .sort((a, b) => a.firmName.localeCompare(b.firmName))
      .map((prospect) => {
        const firm = progress.get(prospect.firmSlug);
        const booking = leadBooking(
          standing.filter((item) => item.firmSlug === prospect.firmSlug),
          undefined,
          now
        );
        return {
          ...prospect,
          booking: booking ?? null,
          progress: {
            booked: firm?.booked ?? false,
            clicked: firm?.clicked ?? false,
            engaged: firm?.engaged ?? false,
            lastActivityAt: firm?.lastActivityAt ?? null,
            viewed: firm?.viewed ?? false,
          },
          stage: stageOf(prospect, firm),
        };
      });
  },
});

export const upsertProspects = internalMutation({
  args: { overwrite: v.boolean(), prospects: v.array(prospectInput) },
  handler: async (ctx, { overwrite, prospects }) => {
    const now = Date.now();
    const results: {
      action: "created" | "updated" | "unchanged";
      firmSlug: string;
    }[] = [];
    // In order, so a slug repeated in one batch merges into the row its first copy made.
    for (const input of prospects) {
      // biome-ignore lint/performance/noAwaitInLoops: later items may depend on rows earlier ones wrote
      const existing = await prospectBySlug(ctx, input.firmSlug);
      if (!existing) {
        if (!input.firmName) {
          // Throwing rolls back the whole batch.
          throw new ConvexError(
            `${input.firmSlug}: firmName is required to create a prospect`
          );
        }
        await ctx.db.insert("prospects", newProspect(input, now));
        results.push({ action: "created", firmSlug: input.firmSlug });
        continue;
      }
      const patch = mergeProspect(existing, input, overwrite, now);
      if (Object.keys(patch).length === 0) {
        results.push({ action: "unchanged", firmSlug: input.firmSlug });
        continue;
      }
      await ctx.db.patch(existing._id, { ...patch, updatedAt: now });
      results.push({ action: "updated", firmSlug: input.firmSlug });
    }
    const count = (action: string) =>
      results.filter((result) => result.action === action).length;
    return { created: count("created"), results, updated: count("updated") };
  },
});

export const patchProspectFields = internalMutation({
  args: { clear: v.array(v.string()), input: prospectInput },
  handler: async (ctx, { clear, input }) => {
    const existing = await prospectBySlug(ctx, input.firmSlug);
    if (!existing) {
      return null;
    }
    const now = Date.now();
    // parseProspect only lets known, clearable field names through.
    const patch = patchProspect(
      existing,
      input,
      clear as Parameters<typeof patchProspect>[2],
      now
    );
    await ctx.db.patch(existing._id, { ...patch, updatedAt: now });
    return await ctx.db.get(existing._id);
  },
});

function callPrep(prospect: Doc<"prospects"> | undefined) {
  return prospect
    ? {
        firmName: prospect.firmName,
        owner: prospect.owner,
        painPoint: prospect.painPoint ?? null,
        prepNotes: prospect.prepNotes ?? null,
        savingsEstimate: prospect.savingsEstimate ?? null,
      }
    : null;
}

export const listBookings = internalQuery({
  args: { includeTest: v.boolean(), upcoming: v.boolean() },
  handler: async (ctx, { includeTest, upcoming }) => {
    const [bookings, prospects] = await Promise.all([
      ctx.db.query("bookings").withIndex("by_start_ms").order("asc").collect(),
      ctx.db.query("prospects").collect(),
    ]);
    const bySlug = new Map(prospects.map((p) => [p.firmSlug, p]));
    const now = Date.now();
    return bookings
      .filter((booking) => includeTest || !booking.isTest)
      .filter((booking) => !upcoming || isOpen(booking, now))
      .map((booking) => ({
        ...booking,
        prospect: callPrep(bySlug.get(booking.firmSlug)),
      }));
  },
});

export const summary = internalQuery({
  args: { since: v.optional(v.number()) },
  handler: async (ctx, { since }) => {
    const { bookings, human, progress, prospects } = await loadAll(ctx);
    const now = Date.now();
    const counts = Object.fromEntries(
      OUTREACH_STATUSES.map((status) => [
        status,
        prospects.filter((prospect) => prospect.outreachStatus === status)
          .length,
      ])
    );
    const names = new Map(prospects.map((p) => [p.firmSlug, p.firmName]));
    // Firms Amartya flagged for a prototype, waiting on an agent to build it.
    const demoRequested = prospects
      .filter((prospect) => prospect.demoRequested && !prospect.prototypeLive)
      .map(({ firmName, firmSlug }) => ({ firmName, firmSlug }));
    const recent =
      since === undefined
        ? human.slice(-RECENT_EVENTS)
        : human
            .filter((event) => event.occurredAt > since)
            .slice(-MAX_SINCE_EVENTS);
    return {
      counts: { ...counts, total: prospects.length },
      demoRequested,
      demoRequestedCount: demoRequested.length,
      funnel: computeFunnel(prospects, progress).map(
        ({ count, rate, stage }) => ({ count, rate, stage })
      ),
      recentActivity: recent.reverse().map((event) => ({
        eventType: event.eventType,
        firmName: names.get(event.firmSlug) ?? null,
        firmSlug: event.firmSlug,
        occurredAt: event.occurredAt,
        placement: event.placement ?? null,
        touch: event.touch,
        trigger: event.trigger ?? null,
      })),
      upcomingBookingsCount: bookings.filter(
        (booking) => !booking.isTest && isOpen(booking, now)
      ).length,
    };
  },
});
