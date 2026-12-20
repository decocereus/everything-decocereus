import { createHmac, timingSafeEqual } from "node:crypto";
import { isFirmSlug, sanitizeTouch } from "./outreach.ts";

// Link scanners, unfurlers and scripts open outreach links before (or instead of) a person.
const BOT =
  /bot\b|crawl|spider|slurp|headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp\/|proofpoint|barracuda|mimecast|safelinks|curl\/|wget\/|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|okhttp|axios\/|node-fetch|undici|scrapy|pingdom|uptimerobot|google-inspectiontool|googleother|feedfetcher/i;

const TRAILING_SLASH = /\/$/;

export function detectLikelyBot(userAgent: string): boolean {
  return userAgent.trim() === "" || BOT.test(userAgent);
}

// Cal.com signs the raw body with HMAC-SHA256 and sends the hex digest in X-Cal-Signature-256.
export function verifyCalSignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  const expected = Buffer.from(
    createHmac("sha256", secret).update(rawBody).digest("hex")
  );
  const received = Buffer.from(signature.trim().toLowerCase());
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

export function text(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value !== ""
    ? value.slice(0, max)
    : undefined;
}

const CAL_EVENTS = {
  BOOKING_CANCELLED: "booking_cancelled",
  BOOKING_CREATED: "booking_completed",
  BOOKING_RESCHEDULED: "booking_rescheduled",
} as const;

const HTTP_URL = /^https?:\/\//i;
const NOTES_MAX = 2000;

// Cal.com's built-in booking questions. Everything else in responses is a custom question.
const STANDARD_RESPONSES = new Set([
  "attendeePhoneNumber",
  "email",
  "guests",
  "location",
  "name",
  "notes",
  "rescheduleReason",
]);

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function link(value: unknown): string | undefined {
  return typeof value === "string" && HTTP_URL.test(value)
    ? value.slice(0, 500)
    : undefined;
}

function answer(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value.trim() || undefined;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => answer(item) ?? []).join(", ") || undefined;
  }
}

// The attendee's own words: their note, custom question answers and any cancel or reschedule reason.
function bookingNotes(booking: Record<string, unknown>): string | undefined {
  const responses = record(booking.responses);
  const lines: string[] = [];
  const note =
    answer(booking.additionalNotes) ?? answer(record(responses.notes).value);
  if (note) {
    lines.push(note);
  }
  for (const [key, entry] of Object.entries(responses)) {
    if (STANDARD_RESPONSES.has(key)) {
      continue;
    }
    const { label, value } = record(entry);
    const reply = answer(value);
    if (reply) {
      lines.push(`${answer(label) ?? key}: ${reply}`);
    }
  }
  const rescheduleReason =
    answer(booking.rescheduleReason) ??
    answer(record(responses.rescheduleReason).value);
  if (rescheduleReason) {
    lines.push(`Reschedule reason: ${rescheduleReason}`);
  }
  const cancellationReason = answer(booking.cancellationReason);
  if (cancellationReason) {
    lines.push(`Cancellation reason: ${cancellationReason}`);
  }
  return lines.length > 0 ? lines.join("\n").slice(0, NOTES_MAX) : undefined;
}

// Returns null for PING and every trigger the funnel doesn't track.
export function parseCalBooking(body: unknown) {
  const { triggerEvent, payload } = record(body);
  const eventType =
    typeof triggerEvent === "string" && Object.hasOwn(CAL_EVENTS, triggerEvent)
      ? CAL_EVENTS[triggerEvent as keyof typeof CAL_EVENTS]
      : undefined;
  if (!eventType) {
    return null;
  }
  const booking = record(payload);
  const metadata = record(booking.metadata);
  const attendees = Array.isArray(booking.attendees) ? booking.attendees : [];
  const attendee = record(attendees[0]);
  return {
    attendeeEmail: text(attendee.email, 320),
    attendeeName: text(attendee.name, 200),
    attendeeTimeZone: text(attendee.timeZone, 80),
    bookingEndTime: text(booking.endTime, 64),
    bookingNotes: bookingNotes(booking),
    bookingStartTime: text(booking.startTime, 64),
    bookingTitle: text(booking.title, 200),
    bookingUid: text(booking.uid, 128),
    eventType,
    firmSlug: isFirmSlug(metadata.firm) ? metadata.firm : "unknown",
    isTest: metadata.test === "1",
    meetingUrl: link(metadata.videoCallUrl) ?? link(booking.location),
    phId: text(metadata.ph_id, 128),
    rescheduleUid: text(booking.rescheduleUid, 128),
    touch: sanitizeTouch(metadata.touch),
  };
}

// The outreach Convex deployment keeps the funnel. Without its env vars, events are dropped quietly.
export function forwardToConvex(event: Record<string, unknown>) {
  const site = process.env.OUTREACH_CONVEX_SITE_URL;
  const secret = process.env.OUTREACH_INGEST_SECRET;
  if (!(site && secret)) {
    return Promise.resolve();
  }
  return fetch(`${site.replace(TRAILING_SLASH, "")}/ingest`, {
    body: JSON.stringify(event),
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    signal: AbortSignal.timeout(5000),
  }).then((response) => {
    if (!response.ok) {
      throw new Error(`Convex ingest returned ${response.status}`);
    }
  });
}
