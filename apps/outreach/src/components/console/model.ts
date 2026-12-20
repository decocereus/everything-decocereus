import { UNKNOWN_FIRM } from "@/lib/bookings.ts";
import {
  computeFunnel,
  type FirmProgress,
  type FunnelCell,
  type Progress,
  progressMap,
  visibleEvents,
} from "@/lib/funnel.ts";
import { isActiveOutreach } from "@/lib/leads.ts";
import type {
  BookingDoc,
  EventDoc,
  ProspectDoc,
  SheetTarget,
} from "./types.ts";

export interface Dashboard {
  bookings: BookingDoc[];
  feedEvents: EventDoc[];
  lastWebhookAt: number | null;
  progress: { all: FirmProgress[]; human: FirmProgress[] };
  prospects: ProspectDoc[];
}

export interface Model {
  // Pipeline's firms: sent, or with visible evidence. Waiting and untouched skipped firms stay out.
  active: ProspectDoc[];
  // Visible bookings, oldest first, linked and unlinked.
  bookings: BookingDoc[];
  bookingsBySlug: Map<string, BookingDoc[]>;
  bySlug: Map<string, ProspectDoc>;
  events: EventDoc[];
  funnel: FunnelCell[];
  progress: Map<string, Progress>;
  // Stable alphabetical order, so live updates never reshuffle the list.
  prospects: ProspectDoc[];
}

// Visibility filters evidence first; progress, stages, counts and the calendar follow from it.
export function buildModel(data: Dashboard, hideBots: boolean): Model {
  const progress = progressMap(
    hideBots ? data.progress.human : data.progress.all
  );
  const prospects = [...data.prospects].sort(
    (a, b) =>
      a.firmName.localeCompare(b.firmName, undefined, {
        sensitivity: "base",
      }) || a.firmSlug.localeCompare(b.firmSlug)
  );
  const bySlug = new Map(
    prospects.map((prospect) => [prospect.firmSlug, prospect])
  );
  const bookings = hideBots
    ? data.bookings.filter((booking) => !booking.isTest)
    : data.bookings;
  const bookingsBySlug = new Map<string, BookingDoc[]>();
  for (const booking of bookings) {
    if (booking.firmSlug === UNKNOWN_FIRM) {
      continue;
    }
    const list = bookingsBySlug.get(booking.firmSlug) ?? [];
    list.push(booking);
    bookingsBySlug.set(booking.firmSlug, list);
  }
  return {
    active: prospects.filter((prospect) =>
      isActiveOutreach(prospect, progress.get(prospect.firmSlug))
    ),
    bookings,
    bookingsBySlug,
    bySlug,
    events: visibleEvents(data.feedEvents, hideBots),
    funnel: computeFunnel(prospects, progress),
    progress,
    prospects,
  };
}

export function sheetExists(target: SheetTarget, model: Model): boolean {
  return target.kind === "firm"
    ? model.bySlug.has(target.slug)
    : model.bookings.some((booking) => booking._id === target.bookingId);
}

export function firmName(
  slug: string,
  bySlug: Map<string, ProspectDoc>
): string {
  if (slug === UNKNOWN_FIRM) {
    return "Unlinked";
  }
  return bySlug.get(slug)?.firmName ?? slug;
}

// What a calendar entry is called: the firm, or the attendee while no firm claims it.
export function bookingName(
  booking: BookingDoc,
  bySlug: Map<string, ProspectDoc>
): string {
  if (booking.firmSlug === UNKNOWN_FIRM) {
    return booking.attendeeName || booking.attendeeEmail || "Unlinked booking";
  }
  return firmName(booking.firmSlug, bySlug);
}

export type Searchable = Pick<
  ProspectDoc,
  "email" | "firmName" | "firmSlug" | "owner"
>;

export function matchesSearch(prospect: Searchable, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [prospect.firmName, prospect.firmSlug, prospect.owner, prospect.email]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
