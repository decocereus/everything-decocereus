import type { WithoutSystemFields } from "convex/server";
import { ConvexError, v } from "convex/values";
import { firmProgress } from "../src/lib/funnel.ts";
import type { Doc } from "./_generated/dataModel.js";
import {
  internalMutation,
  type MutationCtx,
  mutation,
  query,
} from "./_generated/server.js";
import { assertAuthToken } from "./auth.ts";
import { httpUrl, titleFromSlug } from "./ingest.ts";
import { isHttpUrl, TEXT_LIMITS } from "./prospects.ts";
import {
  channel,
  eventFields,
  outreachStatus,
  prospectFields,
} from "./schema.ts";

const SLUG = /^[a-z0-9-]{1,80}$/;
const FEED_EVENTS = 300;
const SEED_FIRMS = [
  { firmName: "Diablo Plumbing", firmSlug: "diablo-plumbing" },
  {
    firmName: "Princeton Air Conditioning",
    firmSlug: "princeton-air-conditioning",
  },
  {
    firmName: "Jordan Air + Heat + Plumbing",
    firmSlug: "jordan-air-heat-plumbing",
  },
];

const BOOKING_STATUS = {
  booking_cancelled: "cancelled",
  booking_completed: "confirmed",
  booking_rescheduled: "rescheduled",
} as const;

type Db = Pick<MutationCtx, "db">;
type IngestEvent = WithoutSystemFields<Doc<"events">>;
type Status = Doc<"prospects">["outreachStatus"];

// Agent-written research and drafts, editable from the console too. All optional.
const intelArgs = v
  .object(prospectFields)
  .pick(
    "emailBody",
    "emailConfidence",
    "emailSubject",
    "jobPostUrl",
    "jobRole",
    "linkedinNote",
    "linkedinUrl",
    "location",
    "ownershipFlag",
    "prototypeLive",
    "repliedAt",
    "staffCount"
  ).fields;
type Intel = Partial<Pick<Doc<"prospects">, keyof typeof intelArgs>>;

function fit(key: keyof typeof TEXT_LIMITS, value: string | undefined) {
  return value?.trim().slice(0, TEXT_LIMITS[key]);
}

// These become hrefs, so only http(s) is stored.
function link(key: "jobPostUrl" | "linkedinUrl", value: string | undefined) {
  const url = fit(key, value);
  if (url && !isHttpUrl(url)) {
    throw new ConvexError("INVALID_URL");
  }
  return url;
}

function intelFields(input: Intel) {
  return definedOnly({
    // A live demo answers the request for one.
    demoRequested: input.prototypeLive ? false : undefined,
    emailBody: fit("emailBody", input.emailBody),
    emailConfidence: input.emailConfidence,
    emailSubject: fit("emailSubject", input.emailSubject),
    jobPostUrl: link("jobPostUrl", input.jobPostUrl),
    jobRole: fit("jobRole", input.jobRole),
    linkedinNote: fit("linkedinNote", input.linkedinNote),
    linkedinUrl: link("linkedinUrl", input.linkedinUrl),
    location: fit("location", input.location),
    ownershipFlag: fit("ownershipFlag", input.ownershipFlag),
    prototypeLive: input.prototypeLive,
    repliedAt: input.repliedAt,
    staffCount: fit("staffCount", input.staffCount),
  });
}

// Sending keeps the first send time. Moving back to lead or draft undoes the send; skipping keeps it.
function sentAtAfter(prospect: Doc<"prospects">, status: Status, now: number) {
  if (status === "sent") {
    return prospect.sentAt ?? now;
  }
  return status === "skipped" ? prospect.sentAt : undefined;
}

function prospectBySlug(ctx: Db, firmSlug: string) {
  return ctx.db
    .query("prospects")
    .withIndex("by_slug", (q) => q.eq("firmSlug", firmSlug))
    .unique();
}

function bookingByUid(ctx: Db, bookingUid: string) {
  return ctx.db
    .query("bookings")
    .withIndex("by_uid", (q) => q.eq("bookingUid", bookingUid))
    .unique();
}

// Patching a field with undefined deletes it, so leave missing values out.
function definedOnly<T extends Record<string, unknown>>(fields: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

function clean(value: string | undefined, max: number) {
  return value?.trim().slice(0, max) || undefined;
}

async function assertFirm(ctx: Db, firmSlug: string) {
  if (firmSlug !== "unknown" && !(await prospectBySlug(ctx, firmSlug))) {
    throw new ConvexError("UNKNOWN_FIRM");
  }
}

function isBookingEvent(
  eventType: IngestEvent["eventType"]
): eventType is keyof typeof BOOKING_STATUS {
  return Object.hasOwn(BOOKING_STATUS, eventType);
}

// A booking made from a forwarded link has no firm in its metadata; the attendee's email can still place it.
async function resolveFirm(ctx: Db, event: IngestEvent) {
  const email = event.attendeeEmail?.trim().toLowerCase();
  if (event.firmSlug !== "unknown" || !email) {
    return event.firmSlug;
  }
  const prospects = await ctx.db.query("prospects").collect();
  return (
    prospects.find((prospect) => prospect.email.trim().toLowerCase() === email)
      ?.firmSlug ?? "unknown"
  );
}

function startOf(startTime: string | undefined) {
  const startMs = Date.parse(startTime ?? "");
  return startTime && Number.isFinite(startMs) ? { startMs, startTime } : null;
}

// Keyed by Cal.com uid. A reschedule carries the old uid, so the old row moves instead of staying as a ghost.
async function upsertBooking(ctx: Db, event: IngestEvent) {
  if (!isBookingEvent(event.eventType)) {
    return;
  }
  const status = BOOKING_STATUS[event.eventType];
  const existing = event.bookingUid
    ? await bookingByUid(ctx, event.bookingUid)
    : null;
  const prior =
    event.rescheduleUid && event.rescheduleUid !== event.bookingUid
      ? await bookingByUid(ctx, event.rescheduleUid)
      : null;
  if (existing && prior) {
    await ctx.db.delete(prior._id);
  }
  const row = existing ?? prior;
  const start = startOf(event.bookingStartTime);
  const details = definedOnly({
    attendeeEmail: event.attendeeEmail,
    attendeeName: event.attendeeName,
    attendeeTimeZone: event.attendeeTimeZone,
    bookingNotes: event.bookingNotes,
    endTime: event.bookingEndTime,
    meetingUrl: event.meetingUrl,
    title: event.bookingTitle,
  });
  if (row) {
    // Replays of older webhooks never undo newer state.
    if (event.occurredAt < row.updatedAt) {
      return;
    }
    await ctx.db.patch(row._id, {
      ...details,
      ...start,
      bookingUid: event.bookingUid ?? row.bookingUid,
      // A firm set by hand or by the first webhook stays.
      firmSlug: row.firmSlug === "unknown" ? event.firmSlug : row.firmSlug,
      status,
      updatedAt: event.occurredAt,
    });
    return;
  }
  // A cancellation for a call we never saw has nothing to show on the calendar.
  if (status === "cancelled" || !start) {
    return;
  }
  await ctx.db.insert("bookings", {
    ...details,
    bookingUid:
      event.bookingUid ?? `cal:${event.firmSlug}:${event.bookingStartTime}`,
    createdAt: event.occurredAt,
    firmSlug: event.firmSlug,
    isTest: event.isTest,
    ...start,
    status,
    touch: event.touch,
    updatedAt: event.occurredAt,
  });
}

// Traffic for a dispatch page nobody added yet still gets a row.
// An existing row only has its blanks filled, never what was typed in.
async function ensureProspect(ctx: Db, event: IngestEvent) {
  if (event.firmSlug === "unknown") {
    return;
  }
  const prospect = await prospectBySlug(ctx, event.firmSlug);
  if (!prospect) {
    await ctx.db.insert("prospects", {
      channel: "email",
      createdAt: event.occurredAt,
      email: event.attendeeEmail ?? "",
      firmName: titleFromSlug(event.firmSlug),
      firmSlug: event.firmSlug,
      notes: "",
      outreachStatus: "sent",
      owner: event.attendeeName ?? "",
      sentAt: event.occurredAt,
      updatedAt: event.occurredAt,
    });
    return;
  }
  if (event.isTest) {
    return;
  }
  const blanks = definedOnly({
    email: prospect.email.trim() ? undefined : event.attendeeEmail,
    owner: prospect.owner.trim() ? undefined : event.attendeeName,
  });
  if (Object.keys(blanks).length > 0) {
    await ctx.db.patch(prospect._id, {
      ...blanks,
      updatedAt: event.occurredAt,
    });
  }
}

// Funnel progress reads every event, so old views and bookings still count.
// Only the activity feed is capped.
export const getDashboard = query({
  args: { authToken: v.string() },
  handler: async (ctx, { authToken }) => {
    await assertAuthToken(authToken);
    const [prospects, events, bookings] = await Promise.all([
      ctx.db.query("prospects").collect(),
      ctx.db.query("events").withIndex("by_occurred_at").order("asc").collect(),
      // Tests included; the console's Hide bots & tests toggle filters them.
      ctx.db.query("bookings").withIndex("by_start_ms").order("asc").collect(),
    ]);
    let lastWebhookAt: number | null = null;
    for (const event of events) {
      if (isBookingEvent(event.eventType)) {
        lastWebhookAt = event.occurredAt;
      }
    }
    return {
      bookings,
      feedEvents: events.slice(-FEED_EVENTS).reverse(),
      lastWebhookAt,
      progress: firmProgress(events),
      prospects,
    };
  },
});

// Every event for the firm, bots and tests included, oldest first.
export const getFirmTimeline = query({
  args: { authToken: v.string(), firmSlug: v.string() },
  handler: async (ctx, { authToken, firmSlug }) => {
    await assertAuthToken(authToken);
    return await ctx.db
      .query("events")
      .withIndex("by_firm", (q) => q.eq("firmSlug", firmSlug))
      .order("asc")
      .collect();
  },
});

export const ensureSeeded = mutation({
  args: { authToken: v.string() },
  handler: async (ctx, { authToken }) => {
    await assertAuthToken(authToken);
    if (await ctx.db.query("appState").first()) {
      return;
    }
    // Ingest may have created some of these rows already, so add only the missing ones.
    const now = Date.now();
    await Promise.all(
      SEED_FIRMS.map(async (firm) => {
        if (await prospectBySlug(ctx, firm.firmSlug)) {
          return;
        }
        await ctx.db.insert("prospects", {
          ...firm,
          channel: "email",
          createdAt: now,
          email: "",
          notes: "",
          outreachStatus: "draft",
          owner: "",
          updatedAt: now,
        });
      })
    );
    await ctx.db.insert("appState", { seeded: true });
  },
});

export const createProspect = mutation({
  args: {
    authToken: v.string(),
    channel,
    email: v.string(),
    firmName: v.string(),
    firmSlug: v.string(),
    notes: v.string(),
    outreachStatus,
    owner: v.string(),
    painPoint: v.optional(v.string()),
    prepNotes: v.optional(v.string()),
    savingsEstimate: v.optional(v.string()),
    ...intelArgs,
  },
  handler: async (ctx, { authToken, ...input }) => {
    await assertAuthToken(authToken);
    const firmName = input.firmName.trim();
    if (!firmName) {
      throw new ConvexError("INVALID_NAME");
    }
    if (!SLUG.test(input.firmSlug)) {
      throw new ConvexError("INVALID_SLUG");
    }
    if (await prospectBySlug(ctx, input.firmSlug)) {
      throw new ConvexError("DUPLICATE_SLUG");
    }
    const now = Date.now();
    return await ctx.db.insert("prospects", {
      ...intelFields(input),
      ...definedOnly({
        painPoint: clean(input.painPoint, 4000),
        prepNotes: input.prepNotes?.slice(0, 10_000) || undefined,
        savingsEstimate: clean(input.savingsEstimate, 100),
      }),
      channel: input.channel,
      createdAt: now,
      email: input.email.trim(),
      firmName,
      firmSlug: input.firmSlug,
      notes: input.notes,
      outreachStatus: input.outreachStatus,
      owner: input.owner.trim(),
      sentAt: input.outreachStatus === "sent" ? now : undefined,
      source: "manual",
      updatedAt: now,
    });
  },
});

export const updateProspect = mutation({
  args: {
    authToken: v.string(),
    channel: v.optional(channel),
    companyWebsite: v.optional(v.string()),
    email: v.string(),
    id: v.id("prospects"),
    notes: v.string(),
    outreachStatus,
    owner: v.string(),
    painPoint: v.optional(v.string()),
    prepNotes: v.optional(v.string()),
    savingsEstimate: v.optional(v.string()),
    ...intelArgs,
  },
  handler: async (ctx, { authToken, id, ...input }) => {
    await assertAuthToken(authToken);
    const prospect = await ctx.db.get(id);
    if (!prospect) {
      throw new ConvexError("NOT_FOUND");
    }
    const now = Date.now();
    // Call prep and intel fields change only when sent, so older callers leave them alone.
    await ctx.db.patch(id, {
      ...intelFields(input),
      ...definedOnly({
        channel: input.channel,
        companyWebsite: input.companyWebsite?.trim().slice(0, 500),
        painPoint: input.painPoint?.slice(0, 4000),
        prepNotes: input.prepNotes?.slice(0, 10_000),
        savingsEstimate: input.savingsEstimate?.trim().slice(0, 100),
      }),
      email: input.email.trim(),
      notes: input.notes,
      outreachStatus: input.outreachStatus,
      owner: input.owner.trim(),
      sentAt: sentAtAfter(prospect, input.outreachStatus, now),
      updatedAt: now,
    });
  },
});

export const setProspectStatus = mutation({
  args: {
    authToken: v.string(),
    outreachStatus,
    prospectId: v.id("prospects"),
  },
  handler: async (ctx, { authToken, outreachStatus: status, prospectId }) => {
    await assertAuthToken(authToken);
    const prospect = await ctx.db.get(prospectId);
    if (!prospect) {
      throw new ConvexError("NOT_FOUND");
    }
    if (prospect.outreachStatus === status) {
      return;
    }
    const now = Date.now();
    await ctx.db.patch(prospectId, {
      outreachStatus: status,
      sentAt: sentAtAfter(prospect, status, now),
      updatedAt: now,
    });
  },
});

// Inline edits to the agent-written email or LinkedIn note. Fields left out stay as they are.
export const updateProspectDraft = mutation({
  args: {
    authToken: v.string(),
    emailBody: v.optional(v.string()),
    emailSubject: v.optional(v.string()),
    linkedinNote: v.optional(v.string()),
    prospectId: v.id("prospects"),
  },
  handler: async (ctx, { authToken, prospectId, ...draft }) => {
    await assertAuthToken(authToken);
    if (!(await ctx.db.get(prospectId))) {
      throw new ConvexError("NOT_FOUND");
    }
    await ctx.db.patch(prospectId, {
      ...intelFields(draft),
      updatedAt: Date.now(),
    });
  },
});

// Flags a firm for an agent to build its prototype. A firm whose demo is live needs none.
export const setDemoRequested = mutation({
  args: {
    authToken: v.string(),
    demoRequested: v.boolean(),
    prospectId: v.id("prospects"),
  },
  handler: async (ctx, { authToken, demoRequested, prospectId }) => {
    await assertAuthToken(authToken);
    const prospect = await ctx.db.get(prospectId);
    if (!prospect) {
      throw new ConvexError("NOT_FOUND");
    }
    const next = demoRequested && !prospect.prototypeLive;
    if (Boolean(prospect.demoRequested) === next) {
      return;
    }
    await ctx.db.patch(prospectId, {
      demoRequested: next,
      updatedAt: Date.now(),
    });
  },
});

export const markSent = mutation({
  args: { authToken: v.string(), id: v.id("prospects") },
  handler: async (ctx, { authToken, id }) => {
    await assertAuthToken(authToken);
    const prospect = await ctx.db.get(id);
    if (!prospect) {
      throw new ConvexError("NOT_FOUND");
    }
    if (prospect.outreachStatus === "sent") {
      return;
    }
    const now = Date.now();
    await ctx.db.patch(id, {
      outreachStatus: "sent",
      sentAt: prospect.sentAt ?? now,
      updatedAt: now,
    });
  },
});

// A real, flagged view so Setup can watch it come back through the live subscription.
export const sendTestEvent = mutation({
  args: { authToken: v.string() },
  handler: async (ctx, { authToken }) => {
    await assertAuthToken(authToken);
    const prospects = await ctx.db.query("prospects").collect();
    prospects.sort((a, b) => a.firmName.localeCompare(b.firmName));
    const occurredAt = Date.now();
    const eventId = await ctx.db.insert("events", {
      eventType: "prototype_viewed",
      firmSlug: prospects[0]?.firmSlug ?? "diablo-plumbing",
      isLikelyBot: false,
      isTest: true,
      occurredAt,
      path: "/setup-test",
      touch: "test",
    });
    return { eventId, occurredAt };
  },
});

// Puts a calendar booking under a firm (or back under "unknown"), with its funnel events.
export const linkBookingToFirm = mutation({
  args: {
    authToken: v.string(),
    bookingId: v.id("bookings"),
    firmSlug: v.string(),
  },
  handler: async (ctx, { authToken, bookingId, firmSlug }) => {
    await assertAuthToken(authToken);
    const booking = await ctx.db.get(bookingId);
    if (!booking) {
      throw new ConvexError("NOT_FOUND");
    }
    await assertFirm(ctx, firmSlug);
    if (booking.firmSlug === firmSlug) {
      return;
    }
    const events = await ctx.db
      .query("events")
      .withIndex("by_firm", (q) => q.eq("firmSlug", booking.firmSlug))
      .collect();
    await Promise.all(
      events
        .filter((event) => event.bookingUid === booking.bookingUid)
        .map((event) => ctx.db.patch(event._id, { firmSlug }))
    );
    await ctx.db.patch(bookingId, { firmSlug, updatedAt: Date.now() });
  },
});

// A call booked over email or phone, on the same calendar as Cal.com bookings.
export const createManualBooking = mutation({
  args: {
    attendeeEmail: v.optional(v.string()),
    attendeeName: v.optional(v.string()),
    authToken: v.string(),
    bookingNotes: v.optional(v.string()),
    endTime: v.optional(v.string()),
    firmSlug: v.string(),
    meetingUrl: v.optional(v.string()),
    startTime: v.string(),
    title: v.optional(v.string()),
  },
  handler: async (ctx, { authToken, ...input }) => {
    await assertAuthToken(authToken);
    const startMs = Date.parse(input.startTime);
    if (!Number.isFinite(startMs)) {
      throw new ConvexError("INVALID_START");
    }
    const endMs =
      input.endTime === undefined ? startMs : Date.parse(input.endTime);
    if (!(Number.isFinite(endMs) && endMs >= startMs)) {
      throw new ConvexError("INVALID_END");
    }
    const meetingUrl = clean(input.meetingUrl, 500);
    if (meetingUrl && !httpUrl(meetingUrl)) {
      throw new ConvexError("INVALID_URL");
    }
    await assertFirm(ctx, input.firmSlug);
    const now = Date.now();
    return await ctx.db.insert("bookings", {
      ...definedOnly({
        attendeeEmail: clean(input.attendeeEmail, 320),
        attendeeName: clean(input.attendeeName, 200),
        bookingNotes: clean(input.bookingNotes, 2000),
        endTime:
          input.endTime === undefined
            ? undefined
            : new Date(endMs).toISOString(),
        meetingUrl,
        title: clean(input.title, 200),
      }),
      bookingUid: `manual:${crypto.randomUUID()}`,
      createdAt: now,
      firmSlug: input.firmSlug,
      isTest: false,
      startMs,
      startTime: new Date(startMs).toISOString(),
      status: "confirmed",
      touch: "manual",
      updatedAt: now,
    });
  },
});

export const recordIngestedEvent = internalMutation({
  args: eventFields,
  handler: async (ctx, input) => {
    const event = { ...input, firmSlug: await resolveFirm(ctx, input) };
    await ctx.db.insert("events", event);
    await upsertBooking(ctx, event);
    await ensureProspect(ctx, event);
  },
});

// One-off after deploying the bookings table: replays booking events recorded before it existed.
// Run with `npx convex run outreach:backfillBookings`. Safe to repeat.
export const backfillBookings = internalMutation({
  args: {},
  handler: async (ctx) => {
    const events = await ctx.db
      .query("events")
      .withIndex("by_occurred_at")
      .order("asc")
      .collect();
    for (const event of events) {
      // biome-ignore lint/performance/noAwaitInLoops: a reschedule or cancellation needs the booking before it.
      await upsertBooking(ctx, event);
    }
  },
});
