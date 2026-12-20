"use client";

import { useMutation } from "convex/react";
import {
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
  type SubmitEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { Icon } from "@/components/ui/icons.tsx";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs.tsx";
import {
  httpHref,
  isWaiting,
  linkSegments,
  mailtoUrl,
  recipient,
  splitParagraphs,
  withTrackedUrl,
} from "@/lib/leads.ts";
import { fullDateTime } from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { CopyButton } from "./copy.tsx";
import {
  changedKeys,
  type DraftForm,
  draftFrom,
  type Editor,
  isDirty,
  startEditor,
  withField,
} from "./prospect-draft.ts";
import { ConfidencePill } from "./stage.tsx";
import type { ProspectDoc } from "./types.ts";

const LINKEDIN_LIMIT = 300;
export const SEND_TITLE_ID = "send-title";
const DRAFT_FORM_ID = "send-draft-form";

type DraftEditor = Editor<DraftForm> | null;

export interface SendOutreachProps {
  draft: DraftEditor;
  onDraft: Dispatch<SetStateAction<DraftEditor>>;
  onEditDetails: () => void;
  prospect: ProspectDoc;
  token: string;
}

function hasMessage(prospect: ProspectDoc) {
  return Boolean(
    prospect.emailSubject?.trim() ||
      prospect.emailBody?.trim() ||
      prospect.linkedinNote?.trim()
  );
}

// The saved message and how it goes out. Sent and skipped firms only read it.
export function SendOutreach(props: SendOutreachProps) {
  const { prospect } = props;
  if (!(isWaiting(prospect) || hasMessage(prospect))) {
    return null;
  }
  if (prospect.outreachStatus === "sent") {
    return (
      <section className="sheet-section send-card">
        <details className="send-sent">
          <summary>
            <Icon className="send-chevron" name="next" size={15} />
            <h3 className="section-title" id={SEND_TITLE_ID}>
              Sent email
            </h3>
            {prospect.sentAt ? (
              <span className="meta text-muted">
                {fullDateTime(prospect.sentAt)}
              </span>
            ) : null}
          </summary>
          <Message {...props} readOnly />
        </details>
      </section>
    );
  }
  const skipped = prospect.outreachStatus === "skipped";
  const editing = props.draft?.id === prospect._id;
  return (
    <section
      aria-labelledby={SEND_TITLE_ID}
      className="sheet-section send-card"
    >
      <div className="section-head">
        <h3 className="section-title" id={SEND_TITLE_ID} tabIndex={-1}>
          {skipped ? "Saved message" : "Send outreach"}
        </h3>
        {skipped ? (
          <span className="meta text-muted">Skipped · read-only</span>
        ) : null}
        {skipped || editing ? null : (
          <EditDraftToggle onDraft={props.onDraft} prospect={prospect} />
        )}
      </div>
      {editing && props.draft ? (
        <DraftFields {...props} draft={props.draft} />
      ) : (
        <Message {...props} readOnly={skipped} />
      )}
    </section>
  );
}

function EditDraftToggle({
  onDraft,
  prospect,
}: {
  onDraft: SendOutreachProps["onDraft"];
  prospect: ProspectDoc;
}) {
  const start = useCallback(
    () => onDraft(startEditor(prospect, draftFrom)),
    [onDraft, prospect]
  );
  return (
    <button className="link ml-auto" onClick={start} type="button">
      Edit draft
    </button>
  );
}

function Message({
  onEditDetails,
  prospect,
  readOnly,
  token,
}: SendOutreachProps & { readOnly: boolean }) {
  const note = prospect.linkedinNote?.trim();
  const email = (
    <EmailPanel
      onEditDetails={onEditDetails}
      prospect={prospect}
      readOnly={readOnly}
      token={token}
    />
  );
  if (!note) {
    return email;
  }
  return (
    <Tabs className="send-tabs" defaultValue="email">
      <TabsList aria-label="Message" className="segment">
        <Tab className="segment-item" value="email">
          Email
        </Tab>
        <Tab className="segment-item" value="linkedin">
          LinkedIn
        </Tab>
      </TabsList>
      <TabsPanel value="email">{email}</TabsPanel>
      <TabsPanel value="linkedin">
        <LinkedInPanel note={note} prospect={prospect} />
      </TabsPanel>
    </Tabs>
  );
}

function EmailPanel({
  onEditDetails,
  prospect,
  readOnly,
  token,
}: {
  onEditDetails: () => void;
  prospect: ProspectDoc;
  readOnly: boolean;
  token: string;
}) {
  const address = prospect.email.trim();
  const subject = prospect.emailSubject?.trim() ?? "";
  const body = withTrackedUrl(
    prospect.emailBody?.trim() ?? "",
    prospect.firmSlug
  );
  const missing = [
    address ? null : "an email address (Edit details)",
    subject ? null : "a subject (Edit draft)",
    body ? null : "a body (Edit draft)",
  ].filter(Boolean);
  const hintId = `mail-hint-${prospect.firmSlug}`;

  return (
    <div className="send-mail">
      <div className="send-field">
        <span className="send-label">To</span>
        {address ? (
          <div className="send-value send-to">
            <span className="break-anywhere">{recipient(prospect)}</span>
            <ConfidencePill confidence={prospect.emailConfidence} />
            <CopyButton
              accessibleName={`Copy email address for ${prospect.firmName}`}
              className="btn-sm"
              label="Copy email"
              text={address}
            />
          </div>
        ) : (
          <div className="send-value text-muted">
            No email yet.{" "}
            {readOnly ? null : (
              <button className="link" onClick={onEditDetails} type="button">
                Add email in Edit details
              </button>
            )}
          </div>
        )}
      </div>
      <div className="send-field">
        <span className="send-label">Subject</span>
        {subject ? (
          <div className="send-value send-to">
            <span className="send-subject">{subject}</span>
            <CopyButton
              accessibleName={`Copy subject for ${prospect.firmName}`}
              className="btn-sm"
              label="Copy subject"
              text={subject}
            />
          </div>
        ) : (
          <div className="send-value text-muted">No subject yet.</div>
        )}
      </div>
      <div className="send-field">
        <span className="send-label">Body</span>
        {body ? (
          <div className="send-value">
            <Body slug={prospect.firmSlug} text={body} />
            <div className="mt-3">
              <CopyButton
                accessibleName={`Copy email body for ${prospect.firmName}`}
                className="btn-sm"
                label="Copy body"
                text={body}
              />
            </div>
          </div>
        ) : (
          <div className="send-value text-muted">No body yet.</div>
        )}
      </div>
      {readOnly ? null : (
        <SendActions
          hint={
            missing.length > 0
              ? `To open Mail, add ${missing.join(", ")}.`
              : undefined
          }
          hintId={hintId}
          mailto={
            missing.length > 0
              ? undefined
              : mailtoUrl({ body, email: address, subject })
          }
          prospect={prospect}
          token={token}
        />
      )}
    </div>
  );
}

// Paragraphs as written, with the firm's page link drawn as a link.
function Body({ slug, text }: { slug: string; text: string }) {
  return (
    <div className="send-body">
      {splitParagraphs(text).map((paragraph) => (
        <p key={paragraph.start}>
          {linkSegments(paragraph.text, slug).map((part) =>
            part.url ? (
              <a
                className="tracked-url"
                href={part.url}
                key={part.start}
                rel="noopener noreferrer"
                target="_blank"
              >
                {part.text}
              </a>
            ) : (
              <span key={part.start}>{part.text}</span>
            )
          )}
        </p>
      ))}
    </div>
  );
}

function SendActions({
  hint,
  hintId,
  mailto,
  prospect,
  token,
}: {
  hint: string | undefined;
  hintId: string;
  mailto: string | undefined;
  prospect: ProspectDoc;
  token: string;
}) {
  const setStatus = useMutation(api.outreach.setProspectStatus);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const markSent = useCallback(async () => {
    if (state === "saving") {
      return;
    }
    setState("saving");
    try {
      await setStatus({
        authToken: token,
        outreachStatus: "sent",
        prospectId: prospect._id,
      });
      setState("idle");
    } catch {
      setState("failed");
    }
  }, [prospect._id, setStatus, state, token]);

  return (
    <div className="send-actions">
      {mailto ? (
        <a className="btn btn-primary press" href={mailto}>
          <Icon name="mail" size={16} />
          Open in Mail
        </a>
      ) : (
        <button
          aria-describedby={hintId}
          className="btn btn-primary"
          disabled
          type="button"
        >
          <Icon name="mail" size={16} />
          Open in Mail
        </button>
      )}
      <button
        aria-busy={state === "saving" || undefined}
        className="btn press"
        disabled={state === "saving"}
        onClick={markSent}
        type="button"
      >
        <Icon name="check" size={16} />
        {state === "saving" ? "Marking sent…" : "Mark sent"}
      </button>
      {hint ? (
        <p className="meta send-hint text-muted" id={hintId}>
          {hint}
        </p>
      ) : (
        <p className="meta send-hint text-muted">
          Opening Mail doesn’t mark the firm sent. Use Mark sent after you send.
        </p>
      )}
      {state === "failed" ? (
        <p className="field-error send-hint" role="alert">
          Couldn’t mark sent. The draft is kept.{" "}
          <button className="link" onClick={markSent} type="button">
            Retry
          </button>
        </p>
      ) : null}
    </div>
  );
}

function LinkedInPanel({
  note,
  prospect,
}: {
  note: string;
  prospect: ProspectDoc;
}) {
  const profile = httpHref(prospect.linkedinUrl);
  const over = note.length > LINKEDIN_LIMIT;
  return (
    <div className="send-mail">
      <p className="send-body send-note">{note}</p>
      <div className="send-actions">
        <span className="meta" data-over={over || undefined}>
          <span>
            {note.length} / {LINKEDIN_LIMIT}
          </span>
          <span className="sr-only"> characters</span>
          {over ? " · over LinkedIn’s limit" : null}
        </span>
        <CopyButton
          accessibleName={`Copy LinkedIn note for ${prospect.firmName}`}
          className="btn-sm"
          label="Copy note"
          text={note}
        />
        {profile ? (
          <a
            className="btn btn-sm press"
            href={profile}
            rel="noopener noreferrer"
            target="_blank"
          >
            Open LinkedIn
            <Icon name="external" size={14} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

function DraftFields({
  draft,
  onDraft,
  prospect,
  token,
}: SendOutreachProps & { draft: Editor<DraftForm> }) {
  const save = useMutation(api.outreach.updateProspectDraft);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const dirty = isDirty(draft);

  // Focus the subject on entering edit mode; Cmd/Ctrl+Enter saves from any field.
  useEffect(() => {
    const form = document.getElementById(DRAFT_FORM_ID);
    if (!(form instanceof HTMLFormElement)) {
      return;
    }
    form.querySelector("input")?.focus();
    const submitOnShortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        form.requestSubmit();
      }
    };
    form.addEventListener("keydown", submitOnShortcut);
    return () => form.removeEventListener("keydown", submitOnShortcut);
  }, []);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = event.currentTarget;
      if (
        name === "emailSubject" ||
        name === "emailBody" ||
        name === "linkedinNote"
      ) {
        onDraft((current) =>
          current ? withField(current, name, value) : current
        );
        setFailed(false);
      }
    },
    [onDraft]
  );
  const takeConflict = useCallback(
    (key: keyof DraftForm) =>
      onDraft((current) =>
        current ? withField(current, key, current.saved[key]) : current
      ),
    [onDraft]
  );
  const cancel = useCallback(() => onDraft(null), [onDraft]);
  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!dirty || saving) {
        return;
      }
      setSaving(true);
      setFailed(false);
      try {
        const changes: Partial<DraftForm> = {};
        for (const key of changedKeys(draft.form, draft.saved)) {
          changes[key] = draft.form[key];
        }
        await save({ authToken: token, prospectId: prospect._id, ...changes });
        onDraft(null);
      } catch {
        setFailed(true);
      } finally {
        setSaving(false);
      }
    },
    [dirty, draft, onDraft, prospect._id, save, saving, token]
  );

  const noteLength = draft.form.linkedinNote.length;
  const conflict = (key: keyof DraftForm) =>
    draft.conflicts[key] === undefined ? null : (
      <DraftConflict field={key} onUse={takeConflict} />
    );
  return (
    <form
      className="edit-form"
      id={DRAFT_FORM_ID}
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="fields">
        <div className="field full">
          <label htmlFor="draft-emailSubject">Subject</label>
          <input
            autoComplete="off"
            className="input"
            id="draft-emailSubject"
            name="emailSubject"
            onChange={handleChange}
            value={draft.form.emailSubject}
          />
          {conflict("emailSubject")}
        </div>
        <div className="field full">
          <label htmlFor="draft-emailBody">Body</label>
          <textarea
            className="input"
            id="draft-emailBody"
            name="emailBody"
            onChange={handleChange}
            rows={10}
            value={draft.form.emailBody}
          />
          {conflict("emailBody")}
        </div>
        <div className="field full">
          <label htmlFor="draft-linkedinNote">
            LinkedIn note · {noteLength} / {LINKEDIN_LIMIT}
          </label>
          <textarea
            className="input"
            id="draft-linkedinNote"
            name="linkedinNote"
            onChange={handleChange}
            rows={4}
            value={draft.form.linkedinNote}
          />
          {conflict("linkedinNote")}
        </div>
      </div>
      <div className="send-foot draft-foot">
        <span className="unsaved" data-dirty={dirty || undefined}>
          {dirty ? "Unsaved changes" : "No changes yet"}
        </span>
        {failed ? (
          <span className="field-error" role="alert">
            Couldn’t save. Your edits are kept; try again.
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
          {saving ? "Saving…" : "Save draft"}
        </button>
      </div>
    </form>
  );
}

function DraftConflict({
  field,
  onUse,
}: {
  field: keyof DraftForm;
  onUse: (key: keyof DraftForm) => void;
}) {
  const use = useCallback(() => onUse(field), [field, onUse]);
  return (
    <span className="conflict" role="status">
      Changed elsewhere since you started editing.{" "}
      <button className="link" onClick={use} type="button">
        Use that
      </button>
    </span>
  );
}
