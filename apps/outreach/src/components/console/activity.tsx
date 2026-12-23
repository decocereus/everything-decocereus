"use client";

import {
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Figure } from "@/components/ui/figure.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { Select } from "@/components/ui/select.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { UNKNOWN_FIRM } from "@/lib/bookings.ts";
import {
  eventKind,
  eventVerb,
  KNOWN_TOUCHES,
  kindStage,
  placeLabel,
} from "@/lib/events.ts";
import {
  dateLabel,
  feedGroup,
  fullDateTime,
  relativeTime,
  timeLabel,
} from "@/lib/time.ts";
import { firmName } from "./model.ts";
import { toneIcon } from "./tones.ts";
import type { BookingDoc, EventDoc, OpenSheet, ProspectDoc } from "./types.ts";

const ALL = "all";
const GROUPS = ["Today", "Yesterday", "Earlier"] as const;
const HOUR = 3_600_000;

function stamp(at: number, now: number) {
  const group = feedGroup(at, now);
  if (group === "Today") {
    return now - at < HOUR ? relativeTime(at, now) : timeLabel(at);
  }
  return group === "Yesterday" ? timeLabel(at) : dateLabel(at);
}

// True once the reader has scrolled away from the top of the feed.
function useScrolledAway(threshold = 240) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const update = () => setAway(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  return away;
}

export function Activity({
  arrived,
  bookings,
  bySlug,
  error,
  events,
  firm,
  hideBots,
  now,
  onFirm,
  onHideBots,
  onOpen,
  onRetry,
  prospects,
}: {
  arrived: ReadonlySet<string>;
  bookings: BookingDoc[] | undefined;
  bySlug: Map<string, ProspectDoc>;
  error: Error | undefined;
  events: EventDoc[] | undefined;
  firm: string;
  hideBots: boolean;
  now: number;
  onFirm: (slug: string) => void;
  onHideBots: (value: boolean) => void;
  onOpen: OpenSheet;
  onRetry: () => void;
  prospects: ProspectDoc[] | undefined;
}) {
  const shown = useMemo(
    () =>
      firm === ALL
        ? events
        : events?.filter((event) => event.firmSlug === firm),
    [events, firm]
  );
  const options = useMemo(
    () => [
      { label: "All firms", value: ALL },
      ...(prospects ?? []).map((prospect) => ({
        label: prospect.firmName,
        value: prospect.firmSlug,
      })),
      ...(events?.some((event) => event.firmSlug === UNKNOWN_FIRM)
        ? [{ label: "Unlinked", value: UNKNOWN_FIRM }]
        : []),
    ],
    [events, prospects]
  );
  const bookingByUid = useMemo(
    () =>
      new Map((bookings ?? []).map((booking) => [booking.bookingUid, booking])),
    [bookings]
  );

  // Hold a marker at the newest row the reader has seen; rows above it are new.
  const away = useScrolledAway();
  const newest = shown?.[0]?._id;
  const [marker, setMarker] = useState(newest);
  if (!away && newest !== marker) {
    setMarker(newest);
  }
  const unseen =
    away && marker && shown
      ? Math.max(
          0,
          shown.findIndex((event) => event._id === marker)
        )
      : 0;
  const toTop = useCallback(() => {
    window.scrollTo({ behavior: "smooth", top: 0 });
    document.getElementById("activity-title")?.focus({ preventScroll: true });
  }, []);

  let body: React.ReactNode;
  if (error && !shown) {
    body = (
      <div className="empty" role="alert">
        Couldn’t load activity.{" "}
        <button className="link" onClick={onRetry} type="button">
          Retry
        </button>
      </div>
    );
  } else if (shown) {
    body =
      shown.length === 0 ? (
        <div className="empty">
          <Figure className="empty-figure" />
          No events recorded
        </div>
      ) : (
        GROUPS.map((group) => {
          const items = shown.filter(
            (event) => feedGroup(event.occurredAt, now) === group
          );
          if (items.length === 0) {
            return null;
          }
          return (
            <section aria-labelledby={`feed-${group}`} key={group}>
              <h3 className="daytitle" id={`feed-${group}`}>
                {group}
              </h3>
              <ul>
                {items.map((event) => (
                  <FeedRow
                    arrived={arrived.has(event._id)}
                    booking={
                      event.bookingUid
                        ? bookingByUid.get(event.bookingUid)
                        : undefined
                    }
                    bySlug={bySlug}
                    event={event}
                    key={event._id}
                    now={now}
                    onOpen={onOpen}
                  />
                ))}
              </ul>
            </section>
          );
        })
      );
  } else {
    body = (
      <div aria-busy="true" className="grid gap-3 p-5">
        <span className="skeleton h-10" />
        <span className="skeleton h-10" />
        <span className="skeleton h-10" />
      </div>
    );
  }

  return (
    <section aria-labelledby="activity-title" className="feed">
      <div className="bar">
        <h1 className="title" id="activity-title" tabIndex={-1}>
          Activity
        </h1>
        <div className="bar-tools">
          <Switch
            checked={hideBots}
            label="Hide bots & tests"
            onCheckedChange={onHideBots}
          />
          <Select
            ariaLabel="Filter activity by firm"
            className="feed-firm"
            onValueChange={onFirm}
            options={options}
            value={firm}
          />
        </div>
      </div>
      {unseen > 0 ? (
        <button className="new-pill press" onClick={toTop} type="button">
          <Icon name="up" size={15} />
          {unseen} new {unseen === 1 ? "event" : "events"}
        </button>
      ) : null}
      <div className="panel data-panel">{body}</div>
      <p className="foot">
        The feed shows the latest 300 events. Open a firm for its full timeline.
      </p>
    </section>
  );
}

function FeedRow({
  arrived,
  booking,
  bySlug,
  event,
  now,
  onOpen,
}: {
  arrived: boolean;
  booking: BookingDoc | undefined;
  bySlug: Map<string, ProspectDoc>;
  event: EventDoc;
  now: number;
  onOpen: OpenSheet;
}) {
  const unlinked = event.firmSlug === UNKNOWN_FIRM;
  const handleOpen = useCallback(
    (click: MouseEvent<HTMLButtonElement>) => {
      if (unlinked && booking) {
        onOpen(
          { bookingId: booking._id, kind: "unlinked" },
          click.currentTarget
        );
      } else if (!unlinked) {
        onOpen(
          { bookingId: booking?._id, kind: "firm", slug: event.firmSlug },
          click.currentTarget
        );
      }
    },
    [booking, event.firmSlug, onOpen, unlinked]
  );
  const kind = eventKind(event);
  const name = unlinked
    ? event.attendeeName || event.attendeeEmail || "Unlinked visitor"
    : firmName(event.firmSlug, bySlug);
  const where = placeLabel(event);
  const meta = [
    where,
    KNOWN_TOUCHES.has(event.touch) ? `via ${event.touch}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const openable = !unlinked || Boolean(booking);
  const full = eventVerb(event);
  const verb = `${full.charAt(0).toLowerCase()}${full.slice(1)}`;
  return (
    <li className="feed-row" data-arrived={arrived || undefined}>
      <span className="feed-icon" data-tone={kindStage(kind)}>
        <Icon name={toneIcon(kindStage(kind))} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        {openable ? (
          <button
            className="stretch feed-title"
            onClick={handleOpen}
            type="button"
          >
            <strong>{name}</strong> {verb}
          </button>
        ) : (
          <span className="feed-title">
            <strong>{name}</strong> {verb}
          </span>
        )}
        <span className="feed-meta row-sub">
          {unlinked ? <span className="flag">Unlinked</span> : null}
          {event.isLikelyBot ? <span className="flag">Bot</span> : null}
          {event.isTest ? <span className="flag">Test</span> : null}
          {meta}
        </span>
      </div>
      <time
        className="feed-time"
        dateTime={new Date(event.occurredAt).toISOString()}
        title={fullDateTime(event.occurredAt)}
      >
        {stamp(event.occurredAt, now)}
      </time>
    </li>
  );
}
