"use client";

import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import {
  type ChangeEvent,
  type RefObject,
  type SubmitEvent,
  useCallback,
  useId,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { Select } from "@/components/ui/select.tsx";
import { endOf, safeMeetingUrl } from "@/lib/bookings.ts";
import {
  dayKey,
  timeLabel,
  ZONE_SHORT,
  zoneBadge,
  zonedToInstant,
} from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { DiscardGuard } from "./discard.tsx";
import { FirmPicker } from "./firm-picker.tsx";
import type { BookingDoc, ProspectDoc } from "./types.ts";

const DURATIONS = [
  { label: "15 min", value: "15" },
  { label: "30 min", value: "30" },
  { label: "45 min", value: "45" },
  { label: "60 min", value: "60" },
];

interface Draft {
  attendeeEmail: string;
  attendeeName: string;
  date: string;
  duration: string;
  firm: ProspectDoc | null;
  meetingUrl: string;
  notes: string;
  time: string;
}

function emptyDraft(now: number): Draft {
  return {
    attendeeEmail: "",
    attendeeName: "",
    date: dayKey(now),
    duration: "30",
    firm: null,
    meetingUrl: "",
    notes: "",
    time: "",
  };
}

function isDirty(draft: Draft) {
  return Boolean(
    draft.firm ||
      draft.attendeeEmail ||
      draft.attendeeName ||
      draft.meetingUrl ||
      draft.notes ||
      draft.time
  );
}

type TextKey =
  | "attendeeEmail"
  | "attendeeName"
  | "date"
  | "meetingUrl"
  | "notes"
  | "time";

function isTextKey(name: string): name is TextKey {
  return [
    "attendeeEmail",
    "attendeeName",
    "date",
    "meetingUrl",
    "notes",
    "time",
  ].includes(name);
}

interface Errors {
  firm?: string;
  form?: string;
  meetingUrl?: string;
  time?: string;
}

function validate(draft: Draft) {
  const errors: Errors = {};
  if (!draft.firm) {
    errors.firm = "Choose the firm this call is with.";
  }
  const start = zonedToInstant(draft.date, draft.time);
  if (start === null) {
    errors.time = "Enter a valid date and start time.";
  }
  if (draft.meetingUrl.trim() && !safeMeetingUrl(draft.meetingUrl.trim())) {
    errors.meetingUrl = "Use a full https:// meeting link.";
  }
  return { errors, start };
}

export function AddBookingDialog({
  bookings,
  now,
  onCreated,
  onOpenChange,
  open,
  prospects,
  token,
}: {
  bookings: BookingDoc[] | undefined;
  now: number;
  onCreated: (slug: string, bookingId: string) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  prospects: ProspectDoc[] | undefined;
  token: string;
}) {
  const create = useMutation(api.outreach.createManualBooking);
  const id = useId();
  const firmRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(() => emptyDraft(now));
  const [errors, setErrors] = useState<Errors>({});
  // The pending request's id: only that request may clear it.
  const [pendingId, setPendingId] = useState<number | null>(null);
  const pending = pendingId !== null;
  const attempt = useRef(0);
  const [confirming, setConfirming] = useState(false);
  const dirty = isDirty(draft);

  const close = useCallback(() => {
    setConfirming(false);
    onOpenChange(false);
  }, [onOpenChange]);
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        onOpenChange(true);
      } else if (dirty) {
        setConfirming(true);
      } else {
        close();
      }
    },
    [close, dirty, onOpenChange]
  );
  const keepEditing = useCallback(() => setConfirming(false), []);
  const handleSettled = useCallback((next: boolean) => {
    if (!next) {
      setDraft(emptyDraft(Date.now()));
      setErrors({});
    }
  }, []);
  const focusFirm = useCallback(
    () => firmRef.current?.querySelector("input") ?? null,
    []
  );

  const handleText = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = event.currentTarget;
      if (isTextKey(name)) {
        setDraft((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({
          ...current,
          [name]: undefined,
          form: undefined,
        }));
      }
    },
    []
  );
  const handleFirm = useCallback((firm: ProspectDoc | null) => {
    setDraft((current) => ({
      ...current,
      attendeeEmail: current.attendeeEmail || firm?.email || "",
      attendeeName: current.attendeeName || firm?.owner || "",
      firm,
    }));
    setErrors((current) => ({ ...current, firm: undefined }));
  }, []);
  const handleDuration = useCallback(
    (duration: string) => setDraft((current) => ({ ...current, duration })),
    []
  );

  const { start } = validate(draft);
  const end = start === null ? null : start + Number(draft.duration) * 60_000;
  // The same firm already has a call overlapping this slot.
  const clash =
    start !== null && end !== null && draft.firm
      ? bookings?.find(
          (booking) =>
            booking.firmSlug === draft.firm?.firmSlug &&
            booking.status !== "cancelled" &&
            booking.startMs < end &&
            (endOf(booking) ?? booking.startMs + 1) > start
        )
      : undefined;

  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending) {
        return;
      }
      const checked = validate(draft);
      if (
        Object.keys(checked.errors).length > 0 ||
        checked.start === null ||
        !draft.firm
      ) {
        setErrors(checked.errors);
        return;
      }
      attempt.current += 1;
      const mine = attempt.current;
      setPendingId(mine);
      setErrors({});
      const startMs = checked.start;
      try {
        const bookingId = await create({
          attendeeEmail: draft.attendeeEmail || undefined,
          attendeeName: draft.attendeeName || undefined,
          authToken: token,
          bookingNotes: draft.notes || undefined,
          endTime: new Date(
            startMs + Number(draft.duration) * 60_000
          ).toISOString(),
          firmSlug: draft.firm.firmSlug,
          meetingUrl: draft.meetingUrl.trim() || undefined,
          startTime: new Date(startMs).toISOString(),
        });
        const slug = draft.firm.firmSlug;
        close();
        onCreated(slug, bookingId);
      } catch (error) {
        const code = error instanceof ConvexError ? error.data : null;
        setErrors(
          code === "INVALID_URL"
            ? { meetingUrl: "Use a full https:// meeting link." }
            : {
                form: "Couldn’t add the booking. Your entries are kept; try again.",
              }
        );
      } finally {
        setPendingId((current) => (current === mine ? null : current));
      }
    },
    [close, create, draft, onCreated, pending, token]
  );

  return (
    <Dialog
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleSettled}
      open={open}
    >
      <DialogPortal>
        <DialogBackdrop className="scrim" />
        <DialogPopup className="dialog" initialFocus={focusFirm}>
          <form className="dialog-form" noValidate onSubmit={handleSubmit}>
            <header className="dialog-head">
              <DialogTitle className="dialog-title">Add booking</DialogTitle>
              <DialogClose aria-label="Close" className="btn-icon press">
                <Icon name="cancelled" size={18} />
              </DialogClose>
            </header>
            <div className="dialog-body">
              <p className="meta mb-4 text-secondary">
                For a call booked by email or phone. This records it in Outreach
                only; it doesn’t create a Cal.com event or send an invite.
              </p>
              <BookingFields
                clash={clash}
                draft={draft}
                errors={errors}
                firmRef={firmRef}
                id={id}
                now={now}
                onDuration={handleDuration}
                onFirm={handleFirm}
                onText={handleText}
                prospects={prospects ?? []}
                start={start}
              />
              {errors.form ? (
                <p className="field-error mt-3" role="alert">
                  {errors.form}
                </p>
              ) : null}
            </div>
            <footer className="dialog-foot">
              <DialogClose className="btn-quiet press" type="button">
                Cancel
              </DialogClose>
              <button
                aria-busy={pending || undefined}
                className="btn btn-primary press"
                type="submit"
              >
                {pending ? "Adding…" : "Add booking"}
              </button>
            </footer>
          </form>
          <DiscardGuard
            onDiscard={close}
            onKeep={keepEditing}
            open={confirming}
          />
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}

function BookingFields({
  clash,
  draft,
  errors,
  firmRef,
  id,
  now,
  onDuration,
  onFirm,
  onText,
  prospects,
  start,
}: {
  clash: BookingDoc | undefined;
  draft: Draft;
  errors: Errors;
  firmRef: RefObject<HTMLDivElement | null>;
  id: string;
  now: number;
  onDuration: (value: string) => void;
  onFirm: (firm: ProspectDoc | null) => void;
  onText: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  prospects: ProspectDoc[];
  start: number | null;
}) {
  return (
    <div className="fields">
      <div className="field full" ref={firmRef}>
        <label htmlFor={`${id}-firm`}>Firm</label>
        <FirmPicker
          id={`${id}-firm`}
          invalid={Boolean(errors.firm)}
          onChange={onFirm}
          prospects={prospects}
          value={draft.firm}
        />
        {errors.firm ? (
          <span className="field-error">{errors.firm}</span>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor={`${id}-name`}>Attendee name</label>
        <input
          autoComplete="off"
          className="input"
          id={`${id}-name`}
          name="attendeeName"
          onChange={onText}
          value={draft.attendeeName}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`}>Attendee email</label>
        <input
          autoComplete="off"
          className="input"
          id={`${id}-email`}
          inputMode="email"
          name="attendeeEmail"
          onChange={onText}
          type="email"
          value={draft.attendeeEmail}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-date`}>Date</label>
        <input
          className="input"
          id={`${id}-date`}
          name="date"
          onChange={onText}
          type="date"
          value={draft.date}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-time`}>Start time ({ZONE_SHORT})</label>
        <input
          aria-describedby={`${id}-zone`}
          aria-invalid={errors.time ? true : undefined}
          className="input"
          id={`${id}-time`}
          name="time"
          onChange={onText}
          type="time"
          value={draft.time}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-duration`}>Duration</label>
        <Select
          className="w-full"
          id={`${id}-duration`}
          onValueChange={onDuration}
          options={DURATIONS}
          value={draft.duration}
        />
      </div>
      <div className="field">
        <span className="field-label">Zone</span>
        <span className="zone zone-field" id={`${id}-zone`}>
          {zoneBadge(start ?? now)}
        </span>
      </div>
      {errors.time ? (
        <span className="field-error full">{errors.time}</span>
      ) : null}
      {clash ? (
        <span className="conflict full" role="status">
          {draft.firm?.firmName} already has a call at{" "}
          {timeLabel(clash.startMs)} {ZONE_SHORT} that day.
        </span>
      ) : null}
      <div className="field full">
        <label htmlFor={`${id}-url`}>
          Meeting URL <span className="text-muted">(optional)</span>
        </label>
        <input
          aria-invalid={errors.meetingUrl ? true : undefined}
          autoComplete="off"
          className="input"
          id={`${id}-url`}
          inputMode="url"
          name="meetingUrl"
          onChange={onText}
          placeholder="https://"
          value={draft.meetingUrl}
        />
        {errors.meetingUrl ? (
          <span className="field-error">{errors.meetingUrl}</span>
        ) : null}
      </div>
      <div className="field full">
        <label htmlFor={`${id}-notes`}>Booking notes</label>
        <textarea
          className="input"
          id={`${id}-notes`}
          name="notes"
          onChange={onText}
          rows={4}
          value={draft.notes}
        />
      </div>
    </div>
  );
}
