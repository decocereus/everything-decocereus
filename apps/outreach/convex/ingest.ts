// Parses the JSON that apps/agency forwards from /api/outreach/event and /api/webhooks/cal.

const EVENT_TYPES = [
  "prototype_viewed",
  "prototype_engaged",
  "booking_cta_clicked",
  "booking_completed",
  "booking_rescheduled",
  "booking_cancelled",
] as const;
const PLACEMENTS = ["header", "demo", "footer"] as const;
const TRIGGERS = ["demo_play", "dwell"] as const;

export interface IngestedEvent {
  attendeeEmail?: string;
  attendeeName?: string;
  attendeeTimeZone?: string;
  bookingEndTime?: string;
  bookingNotes?: string;
  bookingStartTime?: string;
  bookingTitle?: string;
  bookingUid?: string;
  city?: string;
  country?: string;
  eventType: (typeof EVENT_TYPES)[number];
  firmSlug: string;
  isLikelyBot: boolean;
  isTest: boolean;
  meetingUrl?: string;
  occurredAt: number;
  path?: string;
  placement?: (typeof PLACEMENTS)[number];
  referrer?: string;
  region?: string;
  rescheduleUid?: string;
  sessionId?: string;
  touch: string;
  trigger?: (typeof TRIGGERS)[number];
  userAgent?: string;
}

const OPTIONAL_TEXT = [
  ["attendeeEmail", 320],
  ["attendeeName", 200],
  ["attendeeTimeZone", 80],
  ["bookingEndTime", 64],
  ["bookingNotes", 2000],
  ["bookingStartTime", 64],
  ["bookingTitle", 200],
  ["bookingUid", 128],
  ["city", 100],
  ["country", 8],
  ["meetingUrl", 500],
  ["path", 200],
  ["referrer", 500],
  ["region", 16],
  ["rescheduleUid", 128],
  ["sessionId", 128],
  ["userAgent", 500],
] as const;

const HTTP_URL = /^https?:\/\//i;

// Meeting links end up as hrefs, so only http(s) gets through.
export function httpUrl(value: string | undefined): string | undefined {
  return value && HTTP_URL.test(value) ? value : undefined;
}

function oneOf<T extends string>(values: readonly T[], value: unknown) {
  return values.find((item) => item === value);
}

function filled(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value.trim() !== ""
    ? value.slice(0, max)
    : undefined;
}

export function parseIngest(
  body: unknown,
  now = Date.now()
): IngestedEvent | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const input = body as Record<string, unknown>;
  const eventType = oneOf(EVENT_TYPES, input.eventType);
  const firmSlug = filled(input.firmSlug, 80);
  const touch = input.touch === undefined ? "direct" : filled(input.touch, 32);
  if (!(eventType && firmSlug && touch)) {
    return null;
  }
  for (const flag of ["isLikelyBot", "isTest"]) {
    if (input[flag] !== undefined && typeof input[flag] !== "boolean") {
      return null;
    }
  }
  const event: IngestedEvent = {
    eventType,
    firmSlug,
    isLikelyBot: input.isLikelyBot === true,
    isTest: input.isTest === true,
    occurredAt:
      typeof input.occurredAt === "number" &&
      Number.isFinite(input.occurredAt) &&
      input.occurredAt > 0
        ? input.occurredAt
        : now,
    touch,
  };
  const placement = oneOf(PLACEMENTS, input.placement);
  if (placement) {
    event.placement = placement;
  }
  const trigger = oneOf(TRIGGERS, input.trigger);
  if (trigger) {
    event.trigger = trigger;
  }
  for (const [key, max] of OPTIONAL_TEXT) {
    const value = filled(input[key], max);
    if (value && (key !== "meetingUrl" || httpUrl(value))) {
      event[key] = value;
    }
  }
  return event;
}

export function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
