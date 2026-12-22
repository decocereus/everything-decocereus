import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const eventType = v.union(
  v.literal("prototype_viewed"),
  v.literal("prototype_engaged"),
  v.literal("booking_cta_clicked"),
  v.literal("booking_completed"),
  v.literal("booking_rescheduled"),
  v.literal("booking_cancelled")
);
export const bookingStatus = v.union(
  v.literal("confirmed"),
  v.literal("rescheduled"),
  v.literal("cancelled")
);
export const channel = v.union(v.literal("email"), v.literal("linkedin"));
// lead: surfaced by an agent, needs review. draft: ready to send. sent: sent by Amartya. skipped: passed on; agents leave it alone.
export const outreachStatus = v.union(
  v.literal("lead"),
  v.literal("draft"),
  v.literal("sent"),
  v.literal("skipped")
);
export const emailConfidence = v.union(
  v.literal("verified"),
  v.literal("unverified"),
  v.literal("pattern-guess")
);
export const placement = v.union(
  v.literal("header"),
  v.literal("demo"),
  v.literal("footer")
);
export const trigger = v.union(v.literal("demo_play"), v.literal("dwell"));

export const eventFields = {
  attendeeEmail: v.optional(v.string()),
  attendeeName: v.optional(v.string()),
  attendeeTimeZone: v.optional(v.string()),
  bookingEndTime: v.optional(v.string()),
  bookingNotes: v.optional(v.string()),
  bookingStartTime: v.optional(v.string()),
  bookingTitle: v.optional(v.string()),
  bookingUid: v.optional(v.string()),
  city: v.optional(v.string()),
  country: v.optional(v.string()),
  eventType,
  firmSlug: v.string(),
  isLikelyBot: v.boolean(),
  isTest: v.boolean(),
  meetingUrl: v.optional(v.string()),
  occurredAt: v.number(),
  path: v.optional(v.string()),
  placement: v.optional(placement),
  referrer: v.optional(v.string()),
  region: v.optional(v.string()),
  rescheduleUid: v.optional(v.string()),
  sessionId: v.optional(v.string()),
  touch: v.string(),
  trigger: v.optional(trigger),
  userAgent: v.optional(v.string()),
};

export const secondaryContact = v.object({
  email: v.string(),
  // Epoch ms of the Day-3 e2 follow-up to this contact.
  followUpSentAt: v.optional(v.number()),
  linkedinUrl: v.optional(v.string()),
  name: v.string(),
  repliedAt: v.optional(v.number()),
  sentAt: v.optional(v.number()),
  title: v.optional(v.string()),
});

export const prospectFields = {
  channel,
  companyWebsite: v.optional(v.string()),
  createdAt: v.number(),
  // Amartya wants a prototype built for this firm. Cleared once prototypeLive is set.
  demoRequested: v.optional(v.boolean()),
  email: v.string(),
  emailBody: v.optional(v.string()),
  emailConfidence: v.optional(emailConfidence),
  emailSubject: v.optional(v.string()),
  firmName: v.string(),
  firmSlug: v.string(),
  // Epoch ms of the Day-3 e2 follow-up to the primary contact.
  followUpSentAt: v.optional(v.number()),
  jobPostUrl: v.optional(v.string()),
  jobRole: v.optional(v.string()),
  linkedinNote: v.optional(v.string()),
  linkedinUrl: v.optional(v.string()),
  location: v.optional(v.string()),
  notes: v.string(),
  outreachStatus,
  owner: v.string(),
  ownershipFlag: v.optional(v.string()),
  painPoint: v.optional(v.string()),
  prepNotes: v.optional(v.string()),
  prototypeLive: v.optional(v.boolean()),
  repliedAt: v.optional(v.number()),
  savingsEstimate: v.optional(v.string()),
  // Other people at the firm, beyond the owner.
  secondaryContacts: v.optional(v.array(secondaryContact)),
  sentAt: v.optional(v.number()),
  // Who added the row ("treg", "manual") and which run.
  source: v.optional(v.string()),
  sourceBatch: v.optional(v.string()),
  staffCount: v.optional(v.string()),
  updatedAt: v.number(),
};

export default defineSchema({
  // One row, so the seed firms go in once and stay gone if deleted.
  appState: defineTable({ seeded: v.boolean() }),
  // The calendar: one row per call, kept current by Cal.com webhooks and manual entries.
  // A reschedule moves the row to the new uid and time instead of leaving the old slot behind.
  bookings: defineTable({
    attendeeEmail: v.optional(v.string()),
    attendeeName: v.optional(v.string()),
    attendeeTimeZone: v.optional(v.string()),
    bookingNotes: v.optional(v.string()),
    bookingUid: v.string(),
    createdAt: v.number(),
    endTime: v.optional(v.string()),
    firmSlug: v.string(),
    isTest: v.boolean(),
    meetingUrl: v.optional(v.string()),
    startMs: v.number(),
    startTime: v.string(),
    status: bookingStatus,
    title: v.optional(v.string()),
    touch: v.string(),
    updatedAt: v.number(),
  })
    .index("by_uid", ["bookingUid"])
    .index("by_firm", ["firmSlug", "startMs"])
    .index("by_start_ms", ["startMs"]),
  events: defineTable(eventFields)
    .index("by_firm", ["firmSlug", "occurredAt"])
    .index("by_occurred_at", ["occurredAt"])
    .index("by_type", ["eventType", "occurredAt"]),
  prospects: defineTable(prospectFields).index("by_slug", ["firmSlug"]),
});
