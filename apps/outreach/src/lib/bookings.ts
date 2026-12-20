// Booking rules shared by the calendar, the upcoming list and the dossier. Pure.

export type BookingStatus = "confirmed" | "rescheduled" | "cancelled";

export interface BookingLike {
  _id: string;
  endTime?: string;
  firmSlug: string;
  meetingUrl?: string;
  startMs: number;
  status: BookingStatus;
}

export const UNKNOWN_FIRM = "unknown";

export const STATUS_LABELS: Record<BookingStatus, string> = {
  cancelled: "Cancelled",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
};

export function endOf(booking: BookingLike): number | undefined {
  const end = Date.parse(booking.endTime ?? "");
  return Number.isFinite(end) && end > booking.startMs ? end : undefined;
}

export function durationMinutes(booking: BookingLike): number | undefined {
  const end = endOf(booking);
  return end === undefined
    ? undefined
    : Math.round((end - booking.startMs) / 60_000);
}

export function durationLabel(booking: BookingLike): string | undefined {
  const minutes = durationMinutes(booking);
  if (minutes === undefined) {
    return;
  }
  if (minutes < 60 || minutes % 60 !== 0) {
    return `${minutes} min`;
  }
  return minutes === 60 ? "1 hour" : `${minutes / 60} hours`;
}

export type CallState = "cancelled" | "past" | "now" | "upcoming";

// Elapsed time says nothing about attendance, so a finished slot is only "past".
export function callState(booking: BookingLike, now: number): CallState {
  if (booking.status === "cancelled") {
    return "cancelled";
  }
  const end = endOf(booking);
  if (booking.startMs > now) {
    return "upcoming";
  }
  return end !== undefined && now < end ? "now" : "past";
}

export function isOpen(booking: BookingLike, now: number): boolean {
  const state = callState(booking, now);
  return state === "upcoming" || state === "now";
}

export function statusLabel(booking: BookingLike, now: number): string {
  return callState(booking, now) === "past"
    ? "Past"
    : STATUS_LABELS[booking.status];
}

// Only an https destination is worth a Join button.
export function safeMeetingUrl(url: string | undefined): string | undefined {
  if (!(url && URL.canParse(url))) {
    return;
  }
  const parsed = new URL(url);
  return parsed.protocol === "https:" ? parsed.href : undefined;
}

export function upcomingCalls<T extends BookingLike>(
  bookings: readonly T[],
  now: number
): T[] {
  return bookings
    .filter((booking) => isOpen(booking, now))
    .sort((a, b) => a.startMs - b.startMs);
}

// The call a dossier leads with: the one asked for, else the next open call, else the latest.
export function leadBooking<T extends BookingLike>(
  bookings: readonly T[],
  selectedId: string | undefined,
  now: number
): T | undefined {
  return (
    bookings.find((booking) => booking._id === selectedId) ??
    upcomingCalls(bookings, now)[0] ??
    [...bookings].sort((a, b) => b.startMs - a.startMs)[0]
  );
}
