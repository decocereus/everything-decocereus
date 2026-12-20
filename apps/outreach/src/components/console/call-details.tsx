"use client";

import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { useCallback, useId, useRef, useState } from "react";
import { Select } from "@/components/ui/select.tsx";
import {
  callState,
  durationLabel,
  STATUS_LABELS,
  statusLabel,
} from "@/lib/bookings.ts";
import {
  attendeeClock,
  dateLabel,
  longDateLabel,
  relativeDay,
  timeLabel,
  ZONE_SHORT,
} from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { JoinLink } from "./calendar.tsx";
import { FirmPicker } from "./firm-picker.tsx";
import { Badge } from "./stage.tsx";
import type { Tone } from "./tones.ts";
import type { BookingDoc, ProspectDoc } from "./types.ts";

function toneOf(booking: BookingDoc, now: number): Tone {
  const state = callState(booking, now);
  if (state === "cancelled") {
    return "cancelled";
  }
  return state === "past" ? "past" : "booked";
}

function bookingOptionLabel(booking: BookingDoc) {
  return `${dateLabel(booking.startMs)} · ${timeLabel(booking.startMs)} · ${STATUS_LABELS[booking.status]}`;
}

export function CallDetails({
  bookings,
  current,
  now,
  onPick,
}: {
  bookings: BookingDoc[];
  current: BookingDoc;
  now: number;
  onPick: (id: string) => void;
}) {
  const pickerId = useId();
  const state = callState(current, now);
  const duration = durationLabel(current);
  const theirs = current.attendeeTimeZone
    ? attendeeClock(current.startMs, current.attendeeTimeZone)
    : null;
  const options = [...bookings]
    .sort((a, b) => a.startMs - b.startMs)
    .map((booking) => ({
      label: bookingOptionLabel(booking),
      value: booking._id,
    }));
  return (
    <section aria-labelledby="call-title" className="sheet-section">
      <div className="section-head">
        <h3 className="section-title" id="call-title">
          Call details
        </h3>
        {bookings.length > 1 ? (
          <>
            <label className="sr-only" htmlFor={pickerId}>
              Choose a booking
            </label>
            <Select
              className="booking-picker"
              id={pickerId}
              onValueChange={onPick}
              options={options}
              value={current._id}
            />
          </>
        ) : null}
      </div>
      <div className="meeting" data-state={state}>
        <div className="meeting-top">
          <Badge
            label={statusLabel(current, now)}
            tone={toneOf(current, now)}
          />
          {state === "past" ? (
            <span className="meta text-muted">
              {STATUS_LABELS[current.status]} · attendance not recorded
            </span>
          ) : null}
          <span className="meta ml-auto text-muted">
            {duration ?? "Duration unknown"}
          </span>
        </div>
        <p className="meeting-when">
          {relativeDay(current.startMs, now)}, {timeLabel(current.startMs)}{" "}
          {ZONE_SHORT}
        </p>
        <p className="meeting-sub">
          {longDateLabel(current.startMs)}
          {theirs ? ` · ${theirs} for the attendee` : ""}
        </p>
        <div className="meeting-who">
          <div className="break-anywhere min-w-0 flex-1">
            <strong className="block">
              {current.attendeeName || "Attendee name unknown"}
            </strong>
            <span className="row-sub">
              {current.attendeeEmail || "No email given"}
            </span>
          </div>
          <JoinLink booking={current} label="Join meeting" now={now} primary />
        </div>
        <div className="quote">
          <span className="field-label">Booking notes</span>
          {current.bookingNotes ? (
            <p className="quote-text">{current.bookingNotes}</p>
          ) : (
            <p className="text-muted">No notes or answers on this booking.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function linkError(error: unknown) {
  if (error instanceof ConvexError && error.data === "UNKNOWN_FIRM") {
    return "That firm no longer exists. Pick another.";
  }
  return "Couldn’t link the booking. Your choice is kept; try again.";
}

// Attribution for a provider booking no firm claims: pick, confirm, then link the original uid.
export function LinkToFirm({
  booking,
  onLinked,
  prospects,
  token,
}: {
  booking: BookingDoc;
  onLinked: (slug: string) => void;
  prospects: readonly ProspectDoc[];
  token: string;
}) {
  const link = useMutation(api.outreach.linkBookingToFirm);
  const pickerId = useId();
  const [choice, setChoice] = useState<ProspectDoc | null>(null);
  // The pending request's id: only that request may clear it.
  const [pendingId, setPendingId] = useState<number | null>(null);
  const pending = pendingId !== null;
  const [error, setError] = useState("");
  const attempt = useRef(0);
  const clear = useCallback(() => {
    setChoice(null);
    setError("");
  }, []);
  const confirm = useCallback(async () => {
    if (!choice || pending) {
      return;
    }
    attempt.current += 1;
    const mine = attempt.current;
    const settle = (current: number | null) =>
      current === mine ? null : current;
    setPendingId(mine);
    setError("");
    try {
      await link({
        authToken: token,
        bookingId: booking._id,
        firmSlug: choice.firmSlug,
      });
      setPendingId(settle);
      onLinked(choice.firmSlug);
    } catch (caught) {
      setPendingId(settle);
      setError((current) =>
        mine === attempt.current ? linkError(caught) : current
      );
    }
  }, [booking._id, choice, link, onLinked, pending, token]);

  return (
    <section aria-labelledby="link-title" className="sheet-section">
      <h3 className="section-title" id="link-title">
        Link to firm
      </h3>
      <p className="meta mt-1 text-muted">
        This booking came in without a firm. It stays on the calendar and out of
        firm totals until you link it.
      </p>
      <div className="field mt-4">
        <label htmlFor={pickerId}>Firm</label>
        <FirmPicker
          id={pickerId}
          onChange={setChoice}
          prospects={prospects}
          value={choice}
        />
      </div>
      {choice ? (
        <div className="confirm-link">
          <p>
            Link {booking.attendeeName || "this booking"} to{" "}
            <strong>{choice.firmName}</strong>?
          </p>
          <div className="flex gap-2">
            <button className="btn-quiet press" onClick={clear} type="button">
              Cancel
            </button>
            <button
              aria-busy={pending || undefined}
              className="btn btn-primary press"
              onClick={confirm}
              type="button"
            >
              {pending ? "Linking…" : "Link booking"}
            </button>
          </div>
        </div>
      ) : null}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
