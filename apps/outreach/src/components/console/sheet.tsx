"use client";

import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  type SubmitEvent,
  useCallback,
  useEffect,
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
import { Segmented } from "@/components/ui/radio-group.tsx";
import { leadBooking, UNKNOWN_FIRM } from "@/lib/bookings.ts";
import {
  DISPATCH_ORIGIN,
  type Stage,
  stageOf,
  TOUCHES,
  type Touch,
  touchLabel,
  trackedUrl,
} from "@/lib/funnel.ts";
import { httpHref } from "@/lib/leads.ts";
import { dateLabel, shortDate, timeLabel } from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { CallDetails, LinkToFirm } from "./call-details.tsx";
import { CopyButton } from "./copy.tsx";
import { DemoRequest } from "./demo-request.tsx";
import { DiscardGuard, useUnloadGuard } from "./discard.tsx";
import { Engagement } from "./engagement.tsx";
import type { Model } from "./model.ts";
import {
  changedKeys,
  type DraftForm,
  draftFrom,
  type Editor,
  FIELD_LABELS,
  formFrom,
  isDirty,
  type ProspectForm,
  STATUS_LABELS,
  startEditor,
  syncEditor,
  withField,
} from "./prospect-draft.ts";
import { ProspectFields } from "./prospect-form.tsx";
import { SEND_TITLE_ID, SendOutreach } from "./send-outreach.tsx";
import { Badge, ConfidencePill, StagePill } from "./stage.tsx";
import {
  type BookingDoc,
  type ProspectDoc,
  prepNotesOf,
  type SheetTarget,
} from "./types.ts";

type FactsEditor = Editor<ProspectForm> | null;
type DraftEditor = Editor<DraftForm> | null;

function isTouch(value: string): value is Touch {
  return TOUCHES.some((touch) => touch.value === value);
}

const TOUCH_OPTIONS = TOUCHES.map((touch) => ({
  label: touch.value,
  title: `${touch.value}, ${touch.label}`,
  value: touch.value,
}));

// Keeps a local draft in step with the live record, for the firm it belongs to.
function useEditor<F extends { [K in keyof F]: string }>(
  prospect: ProspectDoc | undefined,
  read: (prospect: ProspectDoc) => F
) {
  const [editor, setEditor] = useState<Editor<F> | null>(null);
  if (
    editor &&
    prospect &&
    editor.id === prospect._id &&
    editor.source !== prospect
  ) {
    setEditor(syncEditor(editor, prospect, read));
  }
  const current =
    editor && prospect && editor.id === prospect._id ? editor : null;
  return [current, setEditor] as const;
}

export function Sheet({
  finalFocus,
  hideBots,
  model,
  now,
  onClose,
  onRetarget,
  onTouch,
  target,
  token,
  touchFor,
}: {
  finalFocus: () => HTMLElement | null;
  hideBots: boolean;
  model: Model | undefined;
  now: number;
  onClose: () => void;
  onRetarget: (target: SheetTarget) => void;
  onTouch: (slug: string, touch: Touch) => void;
  target: SheetTarget | null;
  token: string;
  touchFor: (prospect: ProspectDoc) => Touch;
}) {
  // Keep the last record on screen while the sheet animates out.
  const [shown, setShown] = useState(target);
  if (target && target !== shown) {
    setShown(target);
  }
  const prospect =
    shown?.kind === "firm" ? model?.bySlug.get(shown.slug) : undefined;
  const unlinked =
    shown?.kind === "unlinked"
      ? model?.bookings.find((booking) => booking._id === shown.bookingId)
      : undefined;
  const open = target !== null && Boolean(prospect || unlinked);
  const heading = useRef<HTMLHeadingElement>(null);

  const [editor, setEditor] = useEditor(prospect, formFrom);
  const [draft, setDraft] = useEditor(prospect, draftFrom);
  const dirty = isDirty(editor) || isDirty(draft);
  const [confirming, setConfirming] = useState(false);
  useUnloadGuard(dirty);

  const close = useCallback(() => {
    setConfirming(false);
    setEditor(null);
    setDraft(null);
    onClose();
  }, [onClose, setDraft, setEditor]);
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        return;
      }
      if (dirty) {
        setConfirming(true);
        return;
      }
      close();
    },
    [close, dirty]
  );
  const keepEditing = useCallback(() => setConfirming(false), []);
  // Review & Send lands on the Send outreach heading; everything else on the firm name.
  const toSend = shown?.kind === "firm" && shown.section === "send";
  const initialFocus = useCallback(
    () =>
      (toSend ? document.getElementById(SEND_TITLE_ID) : null) ??
      heading.current,
    [toSend]
  );

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogPortal>
        <DialogBackdrop className="scrim" />
        <DialogPopup
          className="sheet"
          finalFocus={finalFocus}
          initialFocus={initialFocus}
        >
          {prospect && shown?.kind === "firm" ? (
            <FirmContent
              bookingId={shown.bookingId}
              draft={draft}
              editor={editor}
              heading={heading}
              hideBots={hideBots}
              model={model}
              now={now}
              onDraft={setDraft}
              onEditor={setEditor}
              onTouch={onTouch}
              prospect={prospect}
              token={token}
              touch={touchFor(prospect)}
            />
          ) : null}
          {unlinked && model ? (
            <UnlinkedContent
              booking={unlinked}
              heading={heading}
              now={now}
              onRetarget={onRetarget}
              prospects={model.prospects}
              token={token}
            />
          ) : null}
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

function SheetHead({
  children,
  heading,
  title,
}: {
  children: React.ReactNode;
  heading: RefObject<HTMLHeadingElement | null>;
  title: string;
}) {
  return (
    <header className="sheet-head">
      <div className="min-w-0 flex-1">
        <div className="sheet-title-row">
          <DialogTitle className="sheet-title" ref={heading} tabIndex={-1}>
            {title}
          </DialogTitle>
        </div>
        {children}
      </div>
      <DialogClose aria-label="Close" className="btn-icon press">
        <Icon name="cancelled" size={18} />
      </DialogClose>
    </header>
  );
}

function UnlinkedContent({
  booking,
  heading,
  now,
  onRetarget,
  prospects,
  token,
}: {
  booking: BookingDoc;
  heading: RefObject<HTMLHeadingElement | null>;
  now: number;
  onRetarget: (target: SheetTarget) => void;
  prospects: ProspectDoc[];
  token: string;
}) {
  const handleLinked = useCallback(
    (slug: string) =>
      onRetarget({ bookingId: booking._id, kind: "firm", slug }),
    [booking._id, onRetarget]
  );
  const noop = useCallback(() => undefined, []);
  return (
    <>
      <SheetHead
        heading={heading}
        title={
          booking.attendeeName || booking.attendeeEmail || "Unlinked booking"
        }
      >
        <div className="sheet-sub">
          <Badge icon={false} label="Unlinked" tone="past" />
          {booking.attendeeEmail ? (
            <span className="break-anywhere">{booking.attendeeEmail}</span>
          ) : null}
        </div>
      </SheetHead>
      <div className="sheet-body">
        {booking.firmSlug === UNKNOWN_FIRM ? (
          <LinkToFirm
            booking={booking}
            onLinked={handleLinked}
            prospects={prospects}
            token={token}
          />
        ) : null}
        <CallDetails
          bookings={[booking]}
          current={booking}
          now={now}
          onPick={noop}
        />
      </div>
    </>
  );
}

function FirmContent({
  bookingId,
  draft,
  editor,
  heading,
  hideBots,
  model,
  now,
  onDraft,
  onEditor,
  onTouch,
  prospect,
  token,
  touch,
}: {
  bookingId: string | undefined;
  draft: DraftEditor;
  editor: FactsEditor;
  heading: RefObject<HTMLHeadingElement | null>;
  hideBots: boolean;
  model: Model | undefined;
  now: number;
  onDraft: Dispatch<SetStateAction<DraftEditor>>;
  onEditor: Dispatch<SetStateAction<FactsEditor>>;
  onTouch: (slug: string, touch: Touch) => void;
  prospect: ProspectDoc;
  token: string;
  touch: Touch;
}) {
  const { firmName, firmSlug } = prospect;
  const bookings = model?.bookingsBySlug.get(firmSlug) ?? [];
  // Each opening starts at the booking that opened it.
  const [picked, setPicked] = useState({ for: bookingId, id: bookingId });
  if (picked.for !== bookingId) {
    setPicked({ for: bookingId, id: bookingId });
  }
  const handlePick = useCallback(
    (id: string) => setPicked((current) => ({ ...current, id })),
    []
  );
  const lead = leadBooking(bookings, picked.id, now);
  const handleTouch = useCallback(
    (value: string) => {
      if (isTouch(value)) {
        onTouch(firmSlug, value);
      }
    },
    [firmSlug, onTouch]
  );
  const editDetails = useCallback(() => {
    onEditor((current) => current ?? startEditor(prospect, formFrom));
    document
      .getElementById("facts-title")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [onEditor, prospect]);
  const url = trackedUrl(firmSlug, touch);
  const stage = stageOf(prospect, model?.progress.get(firmSlug));

  return (
    <>
      <SheetHead heading={heading} title={firmName}>
        <div className="sheet-sub">
          <HeadStage prospect={prospect} stage={stage} />
          {prospect.prototypeLive ? (
            <a
              className="proto-link"
              href={`${DISPATCH_ORIGIN}/${encodeURIComponent(firmSlug)}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              agents.decocereus.com/{firmSlug}
              <Icon name="external" size={13} />
              <span className="sr-only"> (untracked, opens in a new tab)</span>
            </a>
          ) : (
            <>
              <span className="proto-pending">
                agents.decocereus.com/{firmSlug} · Not published yet
              </span>
              <DemoRequest prospect={prospect} token={token} />
            </>
          )}
        </div>
      </SheetHead>
      <div className="sheet-body">
        {lead ? (
          <CallDetails
            bookings={bookings}
            current={lead}
            now={now}
            onPick={handlePick}
          />
        ) : null}
        <SendOutreach
          draft={draft}
          onDraft={onDraft}
          onEditDetails={editDetails}
          prospect={prospect}
          token={token}
        />
        <Facts
          editor={editor}
          onEditor={onEditor}
          prospect={prospect}
          token={token}
        />
        {prospect.prototypeLive ? (
          <section aria-labelledby="tracked-title" className="sheet-section">
            <div className="section-head">
              <h3 className="section-title" id="tracked-title">
                Tracked link
              </h3>
              <Segmented
                label={`Touch for ${firmName}`}
                onValueChange={handleTouch}
                options={TOUCH_OPTIONS}
                value={touch}
              />
            </div>
            <p className="url">{url}</p>
            <div className="flex flex-wrap items-center gap-3">
              <CopyButton
                accessibleName={`Copy tracked link for ${firmName}, ${touch}`}
                text={url}
              />
              <span className="meta text-muted">{touchLabel(touch)}</span>
            </div>
          </section>
        ) : null}
        <Engagement hideBots={hideBots} prospect={prospect} token={token} />
      </div>
    </>
  );
}

// Before any visit the funnel calls a firm Draft. The header says what it
// really is when it hasn't been written yet, or was set aside.
function HeadStage({
  prospect,
  stage,
}: {
  prospect: ProspectDoc;
  stage: Stage;
}) {
  const status = prospect.outreachStatus;
  if (stage === "draft" && (status === "lead" || status === "skipped")) {
    return (
      <Badge
        icon={false}
        label={STATUS_LABELS[status]}
        tone={status === "skipped" ? "past" : "draft"}
      />
    );
  }
  return <StagePill stage={stage} />;
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer" target="_blank">
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Fact({
  children,
  full,
  label,
}: {
  children: React.ReactNode;
  full?: boolean;
  label: string;
}) {
  return (
    <div className={full ? "full" : undefined}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function sourceLine(prospect: ProspectDoc) {
  const source = prospect.source?.trim();
  if (!source) {
    return null;
  }
  const date = shortDate(prospect.createdAt);
  if (source === "manual") {
    return `Added manually · ${date}`;
  }
  const name = source.charAt(0).toUpperCase() + source.slice(1);
  return `Sourced via ${name} · ${date}`;
}

// Owner, email and status always; optional research only when someone found it.
function FactsList({
  onEdit,
  prospect,
}: {
  onEdit: () => void;
  prospect: ProspectDoc;
}) {
  const owner = prospect.owner.trim();
  const email = prospect.email.trim();
  const optional = (key: keyof ProspectDoc) => {
    const value = prospect[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const jobPost = httpHref(prospect.jobPostUrl);
  const website = httpHref(prospect.companyWebsite);
  const linkedin = httpHref(prospect.linkedinUrl);
  const prep = prepNotesOf(prospect).trim();
  const source = sourceLine(prospect);
  return (
    <>
      <dl className="facts">
        <Fact label={FIELD_LABELS.owner}>
          {owner || (
            <button className="link" onClick={onEdit} type="button">
              Add owner
            </button>
          )}
        </Fact>
        <Fact label={FIELD_LABELS.email}>
          {email ? (
            <span className="fact-inline">
              <span className="break-anywhere">{email}</span>
              <ConfidencePill confidence={prospect.emailConfidence} />
            </span>
          ) : (
            <button className="link" onClick={onEdit} type="button">
              Add email
            </button>
          )}
        </Fact>
        <Fact label={FIELD_LABELS.outreachStatus}>
          {STATUS_LABELS[prospect.outreachStatus]}
        </Fact>
        {prospect.followUpSentAt ? (
          <Fact label="Follow-up sent">{stamp(prospect.followUpSentAt)}</Fact>
        ) : null}
        {prospect.repliedAt ? (
          <Fact label="Replied">{stamp(prospect.repliedAt)}</Fact>
        ) : null}
        {optional("location") ? (
          <Fact label={FIELD_LABELS.location}>{optional("location")}</Fact>
        ) : null}
        {optional("staffCount") ? (
          <Fact label={FIELD_LABELS.staffCount}>{optional("staffCount")}</Fact>
        ) : null}
        {optional("jobRole") || jobPost ? (
          <Fact label={FIELD_LABELS.jobRole}>
            <span className="fact-inline">
              {optional("jobRole")}
              {jobPost ? (
                <ExternalLink href={jobPost} label="Job post" />
              ) : null}
            </span>
          </Fact>
        ) : null}
        {optional("ownershipFlag") ? (
          <Fact label={FIELD_LABELS.ownershipFlag}>
            {optional("ownershipFlag")}
          </Fact>
        ) : null}
        {optional("savingsEstimate") ? (
          <Fact label={FIELD_LABELS.savingsEstimate}>
            {optional("savingsEstimate")}
          </Fact>
        ) : null}
        {website ? (
          <Fact label={FIELD_LABELS.companyWebsite}>
            <ExternalLink href={website} label={optional("companyWebsite")} />
          </Fact>
        ) : null}
        {linkedin ? (
          <Fact label="LinkedIn">
            <ExternalLink href={linkedin} label="Profile" />
          </Fact>
        ) : null}
        {optional("painPoint") ? (
          <Fact full label={FIELD_LABELS.painPoint}>
            <q className="notes">{optional("painPoint")}</q>
          </Fact>
        ) : null}
        {prep ? (
          <Fact full label={FIELD_LABELS.prepNotes}>
            <span className="notes">{prep}</span>
          </Fact>
        ) : null}
      </dl>
      <AdditionalContacts contacts={prospect.secondaryContacts ?? []} />
      {source ? <p className="meta facts-source text-muted">{source}</p> : null}
    </>
  );
}

type SecondaryContact = NonNullable<ProspectDoc["secondaryContacts"]>[number];

function stamp(at: number) {
  return `${dateLabel(at)} · ${timeLabel(at)}`;
}

// Everyone at the firm beyond the owner, with how far each thread got.
function AdditionalContacts({
  contacts,
}: {
  contacts: readonly SecondaryContact[];
}) {
  if (contacts.length === 0) {
    return null;
  }
  return (
    <div className="contacts">
      <h4 className="contacts-title">Additional contacts</h4>
      <ul className="contact-list">
        {contacts.map((contact) => {
          const linkedin = httpHref(contact.linkedinUrl);
          return (
            <li className="contact" key={contact.email}>
              <span className="contact-name">
                {contact.name}
                {contact.title ? (
                  <span className="text-muted"> · {contact.title}</span>
                ) : null}
              </span>
              <span className="fact-inline">
                <a
                  className="link break-anywhere"
                  href={`mailto:${contact.email}`}
                >
                  {contact.email}
                </a>
                {linkedin ? (
                  <ExternalLink href={linkedin} label="LinkedIn" />
                ) : null}
                <ContactStatus contact={contact} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ContactStatus({ contact }: { contact: SecondaryContact }) {
  const tags = [
    contact.sentAt
      ? { label: "Sent", tone: "sent", when: contact.sentAt }
      : null,
    contact.followUpSentAt
      ? {
          label: "Follow-up sent",
          tone: "viewed",
          when: contact.followUpSentAt,
        }
      : null,
    contact.repliedAt
      ? { label: "Replied", tone: "booked", when: contact.repliedAt }
      : null,
  ].filter((tag) => tag !== null);
  return tags.map((tag) => (
    <span
      className="badge badge-sm"
      data-tone={tag.tone}
      key={tag.label}
      title={stamp(tag.when)}
    >
      {tag.label}
      <span className="sr-only"> {stamp(tag.when)}</span>
    </span>
  ));
}

// Optional fields go to Convex only when they changed, so an agent's concurrent research stays.
function factsPayload(form: ProspectForm, saved: ProspectForm) {
  const changed = new Set(changedKeys(form, saved));
  const pick = <K extends keyof ProspectForm>(key: K) =>
    changed.has(key) ? form[key] : undefined;
  return {
    channel: pick("channel"),
    companyWebsite: pick("companyWebsite"),
    emailConfidence: pick("emailConfidence") || undefined,
    jobPostUrl: pick("jobPostUrl"),
    jobRole: pick("jobRole"),
    linkedinUrl: pick("linkedinUrl"),
    location: pick("location"),
    ownershipFlag: pick("ownershipFlag"),
    painPoint: pick("painPoint"),
    prepNotes: pick("prepNotes"),
    prototypeLive: changed.has("prototypeLive")
      ? form.prototypeLive === "yes"
      : undefined,
    savingsEstimate: pick("savingsEstimate"),
    staffCount: pick("staffCount"),
  };
}

function saveError(error: unknown) {
  if (error instanceof ConvexError && error.data === "INVALID_URL") {
    return "Links must start with https:// or http://. Your edits are kept.";
  }
  return "Couldn’t save. Your edits are kept; try again.";
}

function Facts({
  editor,
  onEditor,
  prospect,
  token,
}: {
  editor: FactsEditor;
  onEditor: Dispatch<SetStateAction<FactsEditor>>;
  prospect: ProspectDoc;
  token: string;
}) {
  const update = useMutation(api.outreach.updateProspect);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"" | "saved" | { error: string }>("");
  const formRef = useRef<HTMLFormElement>(null);
  const editing = editor !== null;
  const dirty = isDirty(editor);

  // Focus the first field on entering edit mode; Cmd/Ctrl+Enter saves from any field.
  useEffect(() => {
    const form = formRef.current;
    if (!(editing && form)) {
      return;
    }
    form.querySelector<HTMLElement>("input, button")?.focus({
      preventScroll: true,
    });
    const submitOnShortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        form.requestSubmit();
      }
    };
    form.addEventListener("keydown", submitOnShortcut);
    return () => form.removeEventListener("keydown", submitOnShortcut);
  }, [editing]);
  useEffect(() => {
    if (status !== "saved") {
      return;
    }
    const id = window.setTimeout(() => setStatus(""), 2500);
    return () => window.clearTimeout(id);
  }, [status]);

  const startEdit = useCallback(() => {
    setStatus("");
    onEditor(startEditor(prospect, formFrom));
  }, [onEditor, prospect]);
  const cancel = useCallback(() => onEditor(null), [onEditor]);
  const setField = useCallback(
    <K extends keyof ProspectForm>(key: K, value: ProspectForm[K]) => {
      onEditor((current) =>
        current ? withField(current, key, value) : current
      );
      setStatus("");
    },
    [onEditor]
  );
  const takeConflict = useCallback(
    (key: keyof ProspectForm) =>
      onEditor((current) =>
        current ? withField(current, key, current.saved[key]) : current
      ),
    [onEditor]
  );
  const save = useCallback(async () => {
    if (!(editor && dirty) || saving) {
      return;
    }
    setSaving(true);
    setStatus("");
    try {
      const { form, saved } = editor;
      await update({
        ...factsPayload(form, saved),
        authToken: token,
        email: form.email,
        id: prospect._id,
        notes: prospect.notes,
        outreachStatus: form.outreachStatus,
        owner: form.owner,
      });
      onEditor(null);
      setStatus("saved");
    } catch (error) {
      setStatus({ error: saveError(error) });
    } finally {
      setSaving(false);
    }
  }, [
    dirty,
    editor,
    onEditor,
    prospect._id,
    prospect.notes,
    saving,
    token,
    update,
  ]);
  const handleSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      save();
    },
    [save]
  );

  return (
    <section aria-labelledby="facts-title" className="sheet-section">
      <div className="section-head">
        <h3 className="section-title" id="facts-title">
          What we know
        </h3>
        <span aria-live="polite" className="meta text-booked">
          {status === "saved" ? "Saved" : ""}
        </span>
        {editing ? null : (
          <button className="link ml-auto" onClick={startEdit} type="button">
            Edit details
          </button>
        )}
      </div>
      {editor ? (
        <form
          className="edit-form"
          noValidate
          onSubmit={handleSubmit}
          ref={formRef}
        >
          <ProspectFields
            conflicts={editor.conflicts}
            form={editor.form}
            onField={setField}
            onUseConflict={takeConflict}
          />
          <div className="sheet-foot">
            <span className="unsaved" data-dirty={dirty || undefined}>
              {dirty ? "Unsaved changes" : "No changes yet"}
            </span>
            {typeof status === "object" ? (
              <span className="field-error" role="alert">
                {status.error}
              </span>
            ) : null}
            <button className="btn-quiet press" onClick={cancel} type="button">
              Cancel
            </button>
            <button
              aria-busy={saving || undefined}
              className="btn btn-primary press"
              disabled={!dirty || saving}
              type="submit"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <FactsList onEdit={startEdit} prospect={prospect} />
      )}
    </section>
  );
}
