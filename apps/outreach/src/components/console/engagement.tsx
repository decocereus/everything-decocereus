"use client";

import { Icon } from "@/components/ui/icons.tsx";
import {
  ctaLabel,
  eventKind,
  eventVerb,
  KNOWN_TOUCHES,
  kindStage,
  placeLabel,
} from "@/lib/events.ts";
import { visibleEvents } from "@/lib/funnel.ts";
import { dateLabel, fullDateTime, timeLabel, ZONE_SHORT } from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { useLiveQuery } from "./hooks.ts";
import { toneIcon } from "./tones.ts";
import type { EventDoc, ProspectDoc } from "./types.ts";

function summarize(events: EventDoc[]): string {
  let views = 0;
  let demo = false;
  let dwell = false;
  let cta: EventDoc | undefined;
  let place = "";
  let touch = "";
  for (const event of events) {
    if (event.eventType === "prototype_viewed") {
      views += 1;
    } else if (event.eventType === "prototype_engaged") {
      demo ||= event.trigger === "demo_play";
      dwell ||= event.trigger !== "demo_play";
    } else if (event.eventType === "booking_cta_clicked") {
      cta = event;
    }
    place = placeLabel(event) || place;
    touch = KNOWN_TOUCHES.has(event.touch) ? event.touch : touch;
  }
  let engagement: string | null = null;
  if (demo) {
    engagement = "Played demo";
  } else if (dwell) {
    engagement = "Spent time on page";
  }
  return [
    views ? `${views} ${views === 1 ? "view" : "views"}` : "No views",
    engagement,
    cta ? ctaLabel(cta.placement) : null,
    place || null,
    touch ? `via ${touch}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function bookingDetail(event: EventDoc): string | null {
  const start = Date.parse(event.bookingStartTime ?? "");
  const when = Number.isFinite(start)
    ? `${dateLabel(start)}, ${timeLabel(start)} ${ZONE_SHORT}`
    : null;
  const who = event.attendeeName || event.attendeeEmail;
  if (!(when || who)) {
    return null;
  }
  const prefix = event.eventType === "booking_rescheduled" ? "Now " : "For ";
  return [when ? `${prefix}${when}` : null, who].filter(Boolean).join(" · ");
}

// Oldest first, with the recorded send slotted in where it happened.
function entries(events: EventDoc[], sentAt: number | undefined) {
  const list: { at: number; event?: EventDoc }[] = events.map((event) => ({
    at: event.occurredAt,
    event,
  }));
  if (sentAt !== undefined) {
    list.push({ at: sentAt });
  }
  return list.sort((a, b) => a.at - b.at);
}

export function Engagement({
  hideBots,
  prospect,
  token,
}: {
  hideBots: boolean;
  prospect: ProspectDoc;
  token: string;
}) {
  const timeline = useLiveQuery(api.outreach.getFirmTimeline, {
    authToken: token,
    firmSlug: prospect.firmSlug,
  });
  const all = timeline.data;
  const events = all ? visibleEvents(all, hideBots) : undefined;
  const hidden = all && events ? all.length - events.length : 0;

  let body: React.ReactNode;
  if (timeline.error && !all) {
    body = (
      <p className="field-error" role="alert">
        Couldn’t load this firm’s timeline.
      </p>
    );
  } else if (events) {
    const sent = prospect.sentAt;
    body = (
      <>
        <p className="summary">{summarize(events)}</p>
        {events.length === 0 && sent === undefined ? (
          <p className="meta mt-4 text-muted">No events recorded</p>
        ) : (
          <ol className="timeline">
            {entries(events, sent).map((entry) =>
              entry.event ? (
                <EventEntry event={entry.event} key={entry.event._id} />
              ) : (
                <TimelineEntry
                  at={entry.at}
                  detail={`Via ${prospect.channel === "linkedin" ? "LinkedIn" : "email"} · touch not recorded`}
                  key="sent"
                  tone="sent"
                  verb="Marked sent"
                />
              )
            )}
          </ol>
        )}
        {hidden > 0 ? (
          <p className="meta mt-2 text-muted">
            {hidden} bot or test {hidden === 1 ? "event" : "events"} hidden.
          </p>
        ) : null}
      </>
    );
  } else {
    body = (
      <div aria-busy="true" className="grid gap-2 pt-3">
        <span className="skeleton h-4 w-2/3" />
        <span className="skeleton h-10" />
        <span className="skeleton h-10" />
      </div>
    );
  }
  return (
    <section aria-labelledby="engagement-title" className="sheet-section">
      <h3 className="section-title" id="engagement-title">
        Engagement
      </h3>
      {body}
    </section>
  );
}

function EventEntry({ event }: { event: EventDoc }) {
  const kind = eventKind(event);
  const details = [
    kind === "viewed" || kind === "engaged" || kind === "clicked"
      ? placeLabel(event)
      : bookingDetail(event),
    event.touch && event.touch !== "test" ? `via ${event.touch}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <TimelineEntry
      at={event.occurredAt}
      bot={event.isLikelyBot}
      detail={details}
      test={event.isTest}
      tone={kindStage(kind)}
      verb={eventVerb(event)}
    />
  );
}

function TimelineEntry({
  at,
  bot = false,
  detail,
  test = false,
  tone,
  verb,
}: {
  at: number;
  bot?: boolean;
  detail: string;
  test?: boolean;
  tone: Parameters<typeof toneIcon>[0];
  verb: string;
}) {
  return (
    <li className="history">
      <span className="history-icon" data-tone={tone}>
        <Icon name={toneIcon(tone)} size={14} />
      </span>
      <div className="min-w-0 flex-1">
        <span className="history-verb">
          {verb}
          {bot ? <span className="flag">Bot</span> : null}
          {test ? <span className="flag">Test</span> : null}
        </span>
        {detail ? <span className="row-sub">{detail}</span> : null}
      </div>
      <time
        className="history-time"
        dateTime={new Date(at).toISOString()}
        title={fullDateTime(at)}
      >
        {dateLabel(at)}, {timeLabel(at)}
      </time>
    </li>
  );
}
