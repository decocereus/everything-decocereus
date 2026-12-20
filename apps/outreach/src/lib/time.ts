// Calendar and clock math in the operator's zone. Pure: no React, Convex or DOM.
// Every date the console shows comes from an instant through Intl, so a zone with
// daylight saving or a call that crosses midnight still lands on the right day.

export const OPERATOR_ZONE = "Asia/Kolkata";
export const ZONE_SHORT = "IST";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const DATE_VALUE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_VALUE = /^(\d{2}):(\d{2})$/;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export interface ZonedParts {
  day: number;
  hour: number;
  minute: number;
  month: number;
  // 0 is Monday.
  weekday: number;
  year: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(key: string, options: Intl.DateTimeFormatOptions) {
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat("en-US", options);
    formatters.set(key, cached);
  }
  return cached;
}

export function zonedParts(at: number, zone = OPERATOR_ZONE): ZonedParts {
  const parts = formatter(`parts:${zone}`, {
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
    minute: "numeric",
    month: "numeric",
    timeZone: zone,
    weekday: "short",
    year: "numeric",
  }).formatToParts(at);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: Number(value("day")),
    hour: Number(value("hour")) % 24,
    minute: Number(value("minute")),
    month: Number(value("month")),
    weekday: WEEKDAYS.indexOf(value("weekday") as (typeof WEEKDAYS)[number]),
    year: Number(value("year")),
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

// "2026-12-19": the civil date in the zone, usable as a map key and sortable.
export function dayKey(at: number, zone = OPERATOR_ZONE): string {
  const { day, month, year } = zonedParts(at, zone);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function keyOf(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function keyToUtc(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

// Whole civil days from `from` to `to`.
export function daysBetween(from: string, to: string): number {
  return Math.round((keyToUtc(to) - keyToUtc(from)) / DAY);
}

function offsetAt(at: number, zone: string): number {
  const p = zonedParts(at, zone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return asUtc - Math.floor(at / MINUTE) * MINUTE;
}

// The instant at which the wall clock in `zone` reads `date` (YYYY-MM-DD) and `time` (HH:MM).
// Returns null for a malformed value. A time skipped by daylight saving moves forward.
export function zonedToInstant(
  date: string,
  time: string,
  zone = OPERATOR_ZONE
): number | null {
  const dateMatch = DATE_VALUE.exec(date);
  const timeMatch = TIME_VALUE.exec(time);
  if (!(dateMatch && timeMatch)) {
    return null;
  }
  const [year, month, day] = dateMatch.slice(1).map(Number);
  const [hour, minute] = timeMatch.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23) {
    return null;
  }
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  let at = wall - offsetAt(wall, zone);
  const corrected = wall - offsetAt(at, zone);
  if (corrected !== at) {
    at = corrected;
  }
  return Number.isFinite(at) ? at : null;
}

export function offsetLabel(at: number, zone = OPERATOR_ZONE): string {
  const minutes = Math.round(offsetAt(at, zone) / MINUTE);
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  const rest = abs % 60;
  return `UTC${sign}${Math.floor(abs / 60)}${rest ? `:${pad(rest)}` : ""}`;
}

export function zoneBadge(at: number): string {
  return `${ZONE_SHORT} · ${offsetLabel(at)}`;
}

export function timeLabel(at: number, zone = OPERATOR_ZONE): string {
  return formatter(`time:${zone}`, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: zone,
  }).format(at);
}

// "9:30p", for crowded calendar cells.
export function compactTime(at: number): string {
  return timeLabel(at).replace(" AM", "a").replace(" PM", "p");
}

export function dateLabel(at: number, zone = OPERATOR_ZONE): string {
  return formatter(`date:${zone}`, {
    day: "numeric",
    month: "short",
    timeZone: zone,
    weekday: "short",
  }).format(at);
}

export function longDateLabel(at: number): string {
  return formatter("longdate", {
    day: "numeric",
    month: "long",
    timeZone: OPERATOR_ZONE,
    weekday: "long",
    year: "numeric",
  }).format(at);
}

export function monthTitle(year: number, month: number): string {
  return formatter("month", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(Date.UTC(year, month - 1, 15));
}

export function monthShort(at: number): string {
  return formatter("monthshort", {
    month: "short",
    timeZone: OPERATOR_ZONE,
  }).format(at);
}

// "Dec 19".
export function shortDate(at: number): string {
  return formatter("shortdate", {
    day: "numeric",
    month: "short",
    timeZone: OPERATOR_ZONE,
  }).format(at);
}

export function fullDateTime(at: number): string {
  return `${formatter("full", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    second: "2-digit",
    timeZone: OPERATOR_ZONE,
    weekday: "short",
    year: "numeric",
  }).format(at)} ${ZONE_SHORT}`;
}

export function timeWithSeconds(at: number): string {
  return `${formatter("seconds", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZone: OPERATOR_ZONE,
  }).format(at)} ${ZONE_SHORT}`;
}

// "Today", "Tomorrow", "Yesterday" or "Tue, Dec 22".
export function relativeDay(at: number, now: number): string {
  const diff = daysBetween(dayKey(now), dayKey(at));
  if (diff === 0) {
    return "Today";
  }
  if (diff === 1) {
    return "Tomorrow";
  }
  if (diff === -1) {
    return "Yesterday";
  }
  return dateLabel(at);
}

export function feedGroup(
  at: number,
  now: number
): "Today" | "Yesterday" | "Earlier" {
  const diff = daysBetween(dayKey(at), dayKey(now));
  if (diff <= 0) {
    return "Today";
  }
  return diff === 1 ? "Yesterday" : "Earlier";
}

export function relativeTime(at: number, now: number): string {
  const elapsed = Math.max(0, now - at);
  if (elapsed < MINUTE) {
    return "Just now";
  }
  if (elapsed < HOUR) {
    return `${Math.floor(elapsed / MINUTE)}m ago`;
  }
  const days = daysBetween(dayKey(at), dayKey(now));
  if (elapsed < 6 * HOUR || days === 0) {
    return `${Math.floor(elapsed / HOUR)}h ago`;
  }
  if (days === 1) {
    return "Yesterday";
  }
  return days < 30 ? `${days} days ago` : dateLabel(at);
}

// "Now", "In 20 min", "In 3 hours" or "Tomorrow, 9:30 PM".
export function countdown(
  start: number,
  end: number | undefined,
  now: number
): string {
  if (start <= now && end !== undefined && now < end) {
    return "Now";
  }
  const ahead = start - now;
  const sameDay = dayKey(start) === dayKey(now);
  if (ahead > 0 && ahead < HOUR) {
    return `In ${Math.max(1, Math.round(ahead / MINUTE))} min`;
  }
  if (ahead > 0 && ahead < 6 * HOUR && sameDay) {
    const hours = Math.round(ahead / HOUR);
    return `In ${hours} ${hours === 1 ? "hour" : "hours"}`;
  }
  return `${relativeDay(start, now)}, ${timeLabel(start)}`;
}

// The attendee's own clock, with the date when it differs from the operator's.
export function attendeeClock(at: number, zone: string): string | null {
  try {
    const time = formatter(`zoned:${zone}`, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: zone,
      timeZoneName: "short",
    }).format(at);
    const sameDate = dayKey(at, zone) === dayKey(at);
    return sameDate ? time : `${dateLabel(at, zone)}, ${time}`;
  } catch {
    return null;
  }
}

export interface MonthCursor {
  month: number;
  year: number;
}

export function cursorOf(at: number): MonthCursor {
  const { month, year } = zonedParts(at);
  return { month, year };
}

export function shiftMonth(cursor: MonthCursor, by: number): MonthCursor {
  const index = cursor.year * 12 + (cursor.month - 1) + by;
  return { month: (index % 12) + 1, year: Math.floor(index / 12) };
}

export interface GridDay {
  day: number;
  inMonth: boolean;
  key: string;
}

// Monday-first weeks covering the whole month.
export function monthGrid({ month, year }: MonthCursor): GridDay[][] {
  const first = Date.UTC(year, month - 1, 1);
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Math.ceil((lead + length) / 7) * 7;
  const weeks: GridDay[][] = [];
  for (let index = 0; index < cells; index += 1) {
    const date = new Date(first + (index - lead) * DAY);
    const cell = {
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month - 1,
      key: keyOf(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      ),
    };
    if (index % 7 === 0) {
      weeks.push([]);
    }
    weeks.at(-1)?.push(cell);
  }
  return weeks;
}

export function inMonth(key: string, { month, year }: MonthCursor): boolean {
  return key.startsWith(`${year}-${pad(month)}-`);
}

export const WEEKDAY_NAMES = WEEKDAYS;
