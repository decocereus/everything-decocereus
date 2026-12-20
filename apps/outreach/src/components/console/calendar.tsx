"use client";

import { type MouseEvent, useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icons.tsx";
import {
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover.tsx";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs.tsx";
import {
  callState,
  durationLabel,
  endOf,
  safeMeetingUrl,
  statusLabel,
  UNKNOWN_FIRM,
} from "@/lib/bookings.ts";
import { cx } from "@/lib/cx.ts";
import {
  compactTime,
  countdown,
  dateLabel,
  dayKey,
  inMonth,
  longDateLabel,
  type MonthCursor,
  monthGrid,
  monthShort,
  monthTitle,
  timeLabel,
  WEEKDAY_NAMES,
  ZONE_SHORT,
  zoneBadge,
  zonedParts,
} from "@/lib/time.ts";
import { bookingName } from "./model.ts";
import { Badge } from "./stage.tsx";
import type { Tone } from "./tones.ts";
import type { BookingDoc, OpenSheet, ProspectDoc } from "./types.ts";

export type CalendarMode = "month" | "agenda";

const WEEKDAY_LONG = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function toneOf(booking: BookingDoc, now: number): Tone {
  const state = callState(booking, now);
  if (state === "cancelled") {
    return "cancelled";
  }
  return state === "past" ? "past" : "booked";
}

function describe(
  booking: BookingDoc,
  bySlug: Map<string, ProspectDoc>,
  now: number
) {
  const firm =
    booking.firmSlug === UNKNOWN_FIRM
      ? "unlinked"
      : bookingName(booking, bySlug);
  return [
    statusLabel(booking, now),
    dateLabel(booking.startMs),
    `${timeLabel(booking.startMs)} ${ZONE_SHORT}`,
    booking.attendeeName,
    firm,
  ]
    .filter(Boolean)
    .join(", ");
}

function useOpenBooking(booking: BookingDoc, onOpen: OpenSheet) {
  return useCallback(
    (event: MouseEvent<HTMLElement>) =>
      onOpen(
        booking.firmSlug === UNKNOWN_FIRM
          ? { bookingId: booking._id, kind: "unlinked" }
          : { bookingId: booking._id, kind: "firm", slug: booking.firmSlug },
        event.currentTarget
      ),
    [booking, onOpen]
  );
}

export function JoinLink({
  booking,
  label = "Join call",
  now,
  primary = false,
}: {
  booking: BookingDoc;
  label?: string;
  now: number;
  primary?: boolean;
}) {
  const url = safeMeetingUrl(booking.meetingUrl);
  const state = callState(booking, now);
  if (!url || (state !== "upcoming" && state !== "now")) {
    return null;
  }
  return (
    <a
      className={cx("btn press join", primary && "btn-primary")}
      href={url}
      rel="noopener noreferrer"
      target="_blank"
    >
      <Icon name="video" size={16} />
      {label}
    </a>
  );
}

function DateTile({ at, now }: { at: number; now: number }) {
  return (
    <span
      aria-hidden="true"
      className="date-tile"
      data-today={dayKey(at) === dayKey(now) || undefined}
    >
      <span>{monthShort(at)}</span>
      {zonedParts(at).day}
    </span>
  );
}

export interface CalendarProps {
  bookings: BookingDoc[] | undefined;
  bySlug: Map<string, ProspectDoc>;
  cursor: MonthCursor;
  mode: CalendarMode;
  now: number;
  onAddBooking: () => void;
  onCursor: (cursor: MonthCursor | "today" | -1 | 1) => void;
  onMode: (mode: CalendarMode) => void;
  onOpen: OpenSheet;
  upcoming: BookingDoc[] | undefined;
}

export function Calendar(props: CalendarProps) {
  const { bookings, cursor, mode, now, onCursor } = props;
  const title = monthTitle(cursor.year, cursor.month);
  const handleMode = useCallback(
    (value: unknown) => {
      if (value === "month" || value === "agenda") {
        props.onMode(value);
      }
    },
    [props.onMode]
  );
  const previous = useCallback(() => onCursor(-1), [onCursor]);
  const next = useCallback(() => onCursor(1), [onCursor]);
  const today = useCallback(() => onCursor("today"), [onCursor]);
  const byDay = useMemo(() => {
    const days = new Map<string, BookingDoc[]>();
    for (const booking of bookings ?? []) {
      const key = dayKey(booking.startMs);
      const list = days.get(key) ?? [];
      list.push(booking);
      days.set(key, list);
    }
    for (const list of days.values()) {
      list.sort((a, b) => a.startMs - b.startMs);
    }
    return days;
  }, [bookings]);

  return (
    <Tabs onValueChange={handleMode} value={mode}>
      <div className="bar calendar-bar">
        <div className="bar-title">
          <h1 className="title" id="calendar-title" tabIndex={-1}>
            {title}
          </h1>
          <div className="flex items-center gap-1">
            <button
              aria-label="Previous month"
              className="btn-icon press"
              onClick={previous}
              type="button"
            >
              <Icon name="prev" size={17} />
            </button>
            <button
              aria-label="Next month"
              className="btn-icon press"
              onClick={next}
              type="button"
            >
              <Icon name="next" size={17} />
            </button>
          </div>
          <button className="btn press" onClick={today} type="button">
            Today
          </button>
        </div>
        <div className="bar-tools">
          <span className="zone">{zoneBadge(now)}</span>
          <TabsList aria-label="Calendar view" className="segment">
            <Tab className="segment-item" value="month">
              Month
            </Tab>
            <Tab className="segment-item" value="agenda">
              Agenda
            </Tab>
          </TabsList>
          <button
            className="btn press"
            onClick={props.onAddBooking}
            type="button"
          >
            <Icon name="plus" size={16} />
            Add booking
          </button>
        </div>
      </div>
      <div className="calendar">
        <div aria-busy={!bookings || undefined} className="panel month">
          <TabsPanel aria-label={`${title}, month`} value="month">
            <MonthGrid {...props} byDay={byDay} />
          </TabsPanel>
          <TabsPanel aria-label={`${title}, agenda`} value="agenda">
            <Agenda {...props} byDay={byDay} title={title} />
          </TabsPanel>
        </div>
        <Upcoming {...props} />
      </div>
    </Tabs>
  );
}

function MonthGrid({
  byDay,
  bySlug,
  cursor,
  now,
  onOpen,
}: CalendarProps & { byDay: Map<string, BookingDoc[]> }) {
  const weeks = monthGrid(cursor);
  const todayKey = dayKey(now);
  return (
    <table className="month-grid">
      <thead>
        <tr>
          {WEEKDAY_NAMES.map((day, index) => (
            <th key={day} scope="col">
              <abbr title={WEEKDAY_LONG[index]}>{day}</abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0].key}>
            {week.map((day) => {
              const events = byDay.get(day.key) ?? [];
              return (
                <td
                  data-out={day.inMonth ? undefined : true}
                  data-today={day.key === todayKey || undefined}
                  key={day.key}
                >
                  <span className="day-number">
                    {day.day}
                    {day.key === todayKey ? (
                      <span className="sr-only"> today</span>
                    ) : null}
                  </span>
                  <DayEvents
                    bySlug={bySlug}
                    dayKeyValue={day.key}
                    events={events}
                    now={now}
                    onOpen={onOpen}
                  />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DayEvents({
  bySlug,
  dayKeyValue,
  events,
  now,
  onOpen,
}: {
  bySlug: Map<string, ProspectDoc>;
  dayKeyValue: string;
  events: BookingDoc[];
  now: number;
  onOpen: OpenSheet;
}) {
  if (events.length === 0) {
    return null;
  }
  const crowded = events.length > 2;
  const visible = crowded ? events.slice(0, 2) : events;
  return (
    <div className="day-events">
      {visible.map((booking) => (
        <EventPill
          booking={booking}
          bySlug={bySlug}
          key={booking._id}
          now={now}
          onOpen={onOpen}
        />
      ))}
      {crowded ? (
        <Popover>
          <PopoverTrigger
            aria-label={`${events.length} calls on ${longDateLabel(events[0].startMs)}. Show all`}
            className="more press"
          >
            +{events.length - visible.length} more
          </PopoverTrigger>
          <PopoverPortal>
            <PopoverPositioner className="z-40" sideOffset={6}>
              <PopoverPopup className="menu day-popover">
                <PopoverTitle className="day-popover-title">
                  {longDateLabel(events[0].startMs)}
                </PopoverTitle>
                <div className="grid gap-1" data-day={dayKeyValue}>
                  {events.map((booking) => (
                    <EventPill
                      booking={booking}
                      bySlug={bySlug}
                      key={booking._id}
                      now={now}
                      onOpen={onOpen}
                      wide
                    />
                  ))}
                </div>
              </PopoverPopup>
            </PopoverPositioner>
          </PopoverPortal>
        </Popover>
      ) : null}
    </div>
  );
}

function EventPill({
  booking,
  bySlug,
  now,
  onOpen,
  wide = false,
}: {
  booking: BookingDoc;
  bySlug: Map<string, ProspectDoc>;
  now: number;
  onOpen: OpenSheet;
  wide?: boolean;
}) {
  const open = useOpenBooking(booking, onOpen);
  return (
    <button
      aria-label={describe(booking, bySlug, now)}
      className="event press"
      data-tone={toneOf(booking, now)}
      data-wide={wide || undefined}
      onClick={open}
      type="button"
    >
      <span className="event-time">
        {wide ? timeLabel(booking.startMs) : compactTime(booking.startMs)}
      </span>
      <span className="event-name">{bookingName(booking, bySlug)}</span>
    </button>
  );
}

function Agenda({
  byDay,
  bySlug,
  cursor,
  now,
  onOpen,
  title,
}: CalendarProps & { byDay: Map<string, BookingDoc[]>; title: string }) {
  const days = [...byDay.entries()]
    .filter(([key]) => inMonth(key, cursor))
    .sort(([a], [b]) => a.localeCompare(b));
  if (days.length === 0) {
    return <div className="empty">No calls in {title}.</div>;
  }
  return (
    <div className="agenda">
      {days.map(([key, events]) => (
        <section aria-label={longDateLabel(events[0].startMs)} key={key}>
          <h3 className="daytitle">{longDateLabel(events[0].startMs)}</h3>
          <ul>
            {events.map((booking) => (
              <AgendaRow
                booking={booking}
                bySlug={bySlug}
                key={booking._id}
                now={now}
                onOpen={onOpen}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function AgendaRow({
  booking,
  bySlug,
  now,
  onOpen,
}: {
  booking: BookingDoc;
  bySlug: Map<string, ProspectDoc>;
  now: number;
  onOpen: OpenSheet;
}) {
  const open = useOpenBooking(booking, onOpen);
  const tone = toneOf(booking, now);
  const meta = [booking.attendeeName, durationLabel(booking)]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="agenda-row" data-tone={tone}>
      <time
        className="agenda-time"
        dateTime={new Date(booking.startMs).toISOString()}
      >
        {timeLabel(booking.startMs)}
      </time>
      <div className="agenda-body min-w-0 flex-1">
        <button
          aria-label={describe(booking, bySlug, now)}
          className="stretch row-name"
          onClick={open}
          type="button"
        >
          {bookingName(booking, bySlug)}
        </button>
        {meta ? <span className="row-sub">{meta}</span> : null}
        {booking.bookingNotes ? (
          <span className="agenda-notes">{booking.bookingNotes}</span>
        ) : null}
      </div>
      <Badge label={statusLabel(booking, now)} tone={tone} />
      <JoinLink booking={booking} now={now} />
    </li>
  );
}

function Upcoming({ bySlug, now, onOpen, upcoming }: CalendarProps) {
  const [showAll, setShowAll] = useState(false);
  const toggle = useCallback(() => setShowAll((value) => !value), []);
  return (
    <aside aria-labelledby="upcoming-title" className="panel upcoming">
      <h2 className="upcoming-title" id="upcoming-title">
        Upcoming calls
        {upcoming ? <span className="count">{upcoming.length}</span> : null}
      </h2>
      {upcoming === undefined ? (
        <div aria-busy="true" className="grid gap-3 pt-4">
          <span className="skeleton h-14" />
          <span className="skeleton h-14" />
        </div>
      ) : null}
      {upcoming?.length === 0 ? (
        <p className="upcoming-empty">No upcoming calls</p>
      ) : null}
      {upcoming?.length ? (
        <ul className="calls" data-all={showAll || undefined}>
          {upcoming.map((booking) => (
            <UpcomingCall
              booking={booking}
              bySlug={bySlug}
              key={booking._id}
              now={now}
              onOpen={onOpen}
            />
          ))}
        </ul>
      ) : null}
      {upcoming && upcoming.length > 2 ? (
        <button
          aria-expanded={showAll}
          className="link show-all"
          onClick={toggle}
          type="button"
        >
          {showAll ? "Show fewer" : `Show all ${upcoming.length}`}
        </button>
      ) : null}
    </aside>
  );
}

function UpcomingCall({
  booking,
  bySlug,
  now,
  onOpen,
}: {
  booking: BookingDoc;
  bySlug: Map<string, ProspectDoc>;
  now: number;
  onOpen: OpenSheet;
}) {
  const open = useOpenBooking(booking, onOpen);
  const unlinked = booking.firmSlug === UNKNOWN_FIRM;
  const when = countdown(booking.startMs, endOf(booking), now);
  const meta = [
    unlinked ? booking.attendeeEmail : booking.attendeeName,
    durationLabel(booking),
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="call">
      <div className="call-when" data-now={when === "Now" || undefined}>
        <Icon name="clock" size={15} />
        {when}
      </div>
      <div className="call-main">
        <DateTile at={booking.startMs} now={now} />
        <div className="min-w-0 flex-1">
          <button
            aria-label={describe(booking, bySlug, now)}
            className="stretch row-name"
            onClick={open}
            type="button"
          >
            {bookingName(booking, bySlug)}
          </button>
          {meta ? <span className="row-sub">{meta}</span> : null}
        </div>
      </div>
      {unlinked ? (
        <div className="call-actions">
          <Badge icon={false} label="Unlinked" tone="past" />
          <button className="link raised" onClick={open} type="button">
            Link to firm
          </button>
        </div>
      ) : null}
      <JoinLink booking={booking} now={now} />
    </li>
  );
}
