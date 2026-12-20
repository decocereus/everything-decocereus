// Pure funnel math shared by the console and its tests. No React, Convex or browser APIs.

export type EventType =
  | "prototype_viewed"
  | "prototype_engaged"
  | "booking_cta_clicked"
  | "booking_completed"
  | "booking_rescheduled"
  | "booking_cancelled";

export interface OutreachEvent {
  _id: string;
  attendeeEmail?: string;
  attendeeName?: string;
  bookingStartTime?: string;
  bookingUid?: string;
  city?: string;
  country?: string;
  eventType: EventType;
  firmSlug: string;
  isLikelyBot: boolean;
  isTest: boolean;
  occurredAt: number;
  placement?: "header" | "demo" | "footer";
  region?: string;
  rescheduleUid?: string;
  touch: string;
  trigger?: "demo_play" | "dwell";
}

export type Channel = "email" | "linkedin";
// Only "sent" counts toward the funnel. "lead" and "skipped" sit outside it, like "draft".
export const OUTREACH_STATUSES = ["lead", "draft", "sent", "skipped"] as const;
export type OutreachStatus = (typeof OUTREACH_STATUSES)[number];
export type EmailConfidence = "verified" | "unverified" | "pattern-guess";

export interface Prospect {
  _id: string;
  channel: Channel;
  companyWebsite?: string;
  demoRequested?: boolean;
  email: string;
  emailBody?: string;
  emailConfidence?: EmailConfidence;
  emailSubject?: string;
  firmName: string;
  firmSlug: string;
  jobPostUrl?: string;
  jobRole?: string;
  linkedinNote?: string;
  linkedinUrl?: string;
  location?: string;
  notes: string;
  outreachStatus: OutreachStatus;
  owner: string;
  ownershipFlag?: string;
  painPoint?: string;
  prepNotes?: string;
  prototypeLive?: boolean;
  repliedAt?: number;
  savingsEstimate?: string;
  sentAt?: number;
  source?: string;
  sourceBatch?: string;
  staffCount?: string;
}

export type Stage =
  | "draft"
  | "sent"
  | "viewed"
  | "engaged"
  | "clicked"
  | "booked";
export type FunnelStage = Exclude<Stage, "draft">;

export const STAGE_LABELS: Record<Stage, string> = {
  booked: "Booked",
  clicked: "CTA Clicked",
  draft: "Draft",
  engaged: "Engaged",
  sent: "Sent",
  viewed: "Viewed",
};

export const FUNNEL_STAGES: FunnelStage[] = [
  "sent",
  "viewed",
  "engaged",
  "clicked",
  "booked",
];

export type Place = Pick<OutreachEvent, "city" | "country" | "region">;

export interface Progress {
  booked: boolean;
  clicked: boolean;
  // Where the latest CTA click came from, when the page said.
  clickPlacement: OutreachEvent["placement"];
  // A demo play is stronger evidence than time on page, so they stay apart.
  demoPlayed: boolean;
  engaged: boolean;
  lastActivityAt: number | undefined;
  lastLocation: Place | undefined;
  lastTouch: string | undefined;
  viewed: boolean;
  views: number;
}

export interface FirmProgress extends Progress {
  firmSlug: string;
}

export function visibleEvents<T extends OutreachEvent>(
  events: readonly T[],
  hideBotsAndTests: boolean
): T[] {
  return hideBotsAndTests
    ? events.filter((event) => !(event.isLikelyBot || event.isTest))
    : [...events];
}

// A firm counts as booked while at least one of its bookings stands.
// A reschedule swaps the old uid for the new one, so it stays booked.
// A cancellation without a uid withdraws the most recent standing booking.
export function progressByFirm(
  events: readonly OutreachEvent[]
): Map<string, Progress> {
  const sorted = [...events].sort((a, b) => a.occurredAt - b.occurredAt);
  const result = new Map<string, Progress>();
  const bookings = new Map<string, string[]>();
  for (const event of sorted) {
    const progress = result.get(event.firmSlug) ?? {
      booked: false,
      clicked: false,
      clickPlacement: undefined,
      demoPlayed: false,
      engaged: false,
      lastActivityAt: undefined,
      lastLocation: undefined,
      lastTouch: undefined,
      viewed: false,
      views: 0,
    };
    const standing = bookings.get(event.firmSlug) ?? [];
    switch (event.eventType) {
      case "prototype_viewed":
        progress.viewed = true;
        progress.views += 1;
        break;
      case "prototype_engaged":
        progress.engaged = true;
        progress.demoPlayed ||= event.trigger === "demo_play";
        break;
      case "booking_cta_clicked":
        progress.clicked = true;
        progress.clickPlacement = event.placement ?? progress.clickPlacement;
        break;
      case "booking_completed":
        standing.push(event.bookingUid ?? event._id);
        break;
      case "booking_rescheduled": {
        const prior = event.rescheduleUid
          ? standing.lastIndexOf(event.rescheduleUid)
          : -1;
        if (prior >= 0) {
          standing.splice(prior, 1);
        }
        standing.push(event.bookingUid ?? event._id);
        break;
      }
      case "booking_cancelled": {
        const index = event.bookingUid
          ? standing.lastIndexOf(event.bookingUid)
          : standing.length - 1;
        if (index >= 0) {
          standing.splice(index, 1);
        }
        break;
      }
      default:
        break;
    }
    progress.booked = standing.length > 0;
    progress.lastActivityAt = event.occurredAt;
    progress.lastTouch = event.touch;
    progress.lastLocation = {
      city: event.city,
      country: event.country,
      region: event.region,
    };
    bookings.set(event.firmSlug, standing);
    result.set(event.firmSlug, progress);
  }
  return result;
}

function firmList(progress: Map<string, Progress>): FirmProgress[] {
  return Array.from(progress, ([firmSlug, firm]) => ({ ...firm, firmSlug }));
}

// Per-firm progress over a firm's whole history, with and without bots and tests.
export function firmProgress(events: readonly OutreachEvent[]): {
  all: FirmProgress[];
  human: FirmProgress[];
} {
  return {
    all: firmList(progressByFirm(events)),
    human: firmList(progressByFirm(visibleEvents(events, true))),
  };
}

export function progressMap(
  firms: readonly FirmProgress[]
): Map<string, Progress> {
  return new Map(firms.map((firm) => [firm.firmSlug, firm]));
}

// Engagement outranks status, so a skipped firm that books still shows as booked.
// Without engagement, anything not sent ("lead", "draft", "skipped") sits at the pre-send stage.
export function stageOf(
  prospect: Pick<Prospect, "outreachStatus">,
  progress: Progress | undefined
): Stage {
  if (progress?.booked) {
    return "booked";
  }
  if (progress?.clicked) {
    return "clicked";
  }
  if (progress?.engaged) {
    return "engaged";
  }
  if (progress?.viewed) {
    return "viewed";
  }
  return prospect.outreachStatus === "sent" ? "sent" : "draft";
}

export interface FunnelCell {
  count: number;
  denominator: number | null;
  firms: Set<string>;
  label: string;
  numerator: number | null;
  rate: string;
  stage: FunnelStage;
}

function overlap(a: Set<string>, b: Set<string>) {
  let count = 0;
  for (const slug of a) {
    if (b.has(slug)) {
      count += 1;
    }
  }
  return count;
}

export function computeFunnel(
  prospects: readonly Pick<Prospect, "firmSlug" | "outreachStatus">[],
  progress: Map<string, Progress>
): FunnelCell[] {
  const sets: Record<FunnelStage, Set<string>> = {
    booked: new Set(),
    clicked: new Set(),
    engaged: new Set(),
    sent: new Set(),
    viewed: new Set(),
  };
  for (const prospect of prospects) {
    const slug = prospect.firmSlug;
    const firm = progress.get(slug);
    if (prospect.outreachStatus === "sent") {
      sets.sent.add(slug);
    }
    for (const stage of ["viewed", "engaged", "clicked", "booked"] as const) {
      if (firm?.[stage]) {
        sets[stage].add(slug);
      }
    }
  }
  return FUNNEL_STAGES.map((stage, index) => {
    const firms = sets[stage];
    if (index === 0) {
      return {
        count: firms.size,
        denominator: null,
        firms,
        label: STAGE_LABELS[stage],
        numerator: null,
        rate: "Base",
        stage,
      };
    }
    const previous = sets[FUNNEL_STAGES[index - 1]];
    const numerator = overlap(firms, previous);
    return {
      count: firms.size,
      denominator: previous.size,
      firms,
      label: STAGE_LABELS[stage],
      numerator,
      rate:
        previous.size === 0
          ? "—"
          : `${Math.round((numerator / previous.size) * 100)}%`,
      stage,
    };
  });
}

export const DISPATCH_ORIGIN = "https://agents.decocereus.com";

export const TOUCHES = [
  { label: "First email", value: "e1" },
  { label: "Follow-up email", value: "e2" },
  { label: "LinkedIn", value: "li" },
] as const;
export type Touch = (typeof TOUCHES)[number]["value"];

export function defaultTouch(channel: Channel): Touch {
  return channel === "linkedin" ? "li" : "e1";
}

export function touchLabel(touch: string): string {
  return TOUCHES.find((item) => item.value === touch)?.label ?? touch;
}

export function trackedUrl(firmSlug: string, touch: string): string {
  return `${DISPATCH_ORIGIN}/${firmSlug}?s=${encodeURIComponent(touch)}`;
}

export const SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;

const DIACRITICS = /[\u0300-\u036f]/g;
const AMPERSAND = /&/g;
const NON_SLUG = /[^a-z0-9]+/g;
const EDGE_HYPHENS = /^-+|-+$/g;
const TRAILING_HYPHENS = /-+$/;

export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(DIACRITICS, "")
    .toLowerCase()
    .replace(AMPERSAND, " and ")
    .replace(NON_SLUG, "-")
    .replace(EDGE_HYPHENS, "")
    .slice(0, 80)
    .replace(TRAILING_HYPHENS, "");
}
