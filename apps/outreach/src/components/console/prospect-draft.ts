import type { Channel, EmailConfidence, OutreachStatus } from "@/lib/funnel.ts";
import { type ProspectDoc, prepNotesOf } from "./types.ts";

// The editable facts about a prospect, as text so live updates and conflicts compare simply.
export interface ProspectForm {
  channel: Channel;
  companyWebsite: string;
  email: string;
  // "" while no one has judged the address.
  emailConfidence: EmailConfidence | "";
  jobPostUrl: string;
  jobRole: string;
  linkedinUrl: string;
  location: string;
  outreachStatus: OutreachStatus;
  owner: string;
  ownershipFlag: string;
  painPoint: string;
  prepNotes: string;
  prototypeLive: "yes" | "no";
  savingsEstimate: string;
  staffCount: string;
}

// The agent-written message, edited from Send outreach.
export interface DraftForm {
  emailBody: string;
  emailSubject: string;
  linkedinNote: string;
}

export const CHANNELS = [
  { label: "Email", value: "email" },
  { label: "LinkedIn", value: "linkedin" },
] as const;
export const STATUSES = [
  { label: "Lead", value: "lead" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Skipped", value: "skipped" },
] as const;
export const CONFIDENCES = [
  { label: "Verified", value: "verified" },
  { label: "Unverified", value: "unverified" },
  { label: "Pattern", value: "pattern-guess" },
] as const;

export const STATUS_LABELS: Record<OutreachStatus, string> = {
  draft: "Draft",
  lead: "Lead",
  sent: "Sent",
  skipped: "Skipped",
};

export const FIELD_LABELS: Record<keyof ProspectForm, string> = {
  channel: "Channel",
  companyWebsite: "Website",
  email: "Email",
  emailConfidence: "Email confidence",
  jobPostUrl: "Job post URL",
  jobRole: "Job role",
  linkedinUrl: "LinkedIn URL",
  location: "Location",
  outreachStatus: "Status",
  owner: "Owner",
  ownershipFlag: "Ownership",
  painPoint: "Pain quote",
  prepNotes: "Prep notes",
  prototypeLive: "Demo live",
  savingsEstimate: "Estimated savings",
  staffCount: "Staff count",
};

export function formFrom(prospect: ProspectDoc): ProspectForm {
  return {
    channel: prospect.channel,
    companyWebsite: prospect.companyWebsite ?? "",
    email: prospect.email,
    emailConfidence: prospect.emailConfidence ?? "",
    jobPostUrl: prospect.jobPostUrl ?? "",
    jobRole: prospect.jobRole ?? "",
    linkedinUrl: prospect.linkedinUrl ?? "",
    location: prospect.location ?? "",
    outreachStatus: prospect.outreachStatus,
    owner: prospect.owner,
    ownershipFlag: prospect.ownershipFlag ?? "",
    painPoint: prospect.painPoint ?? "",
    prepNotes: prepNotesOf(prospect),
    prototypeLive: prospect.prototypeLive ? "yes" : "no",
    savingsEstimate: prospect.savingsEstimate ?? "",
    staffCount: prospect.staffCount ?? "",
  };
}

export function draftFrom(prospect: ProspectDoc): DraftForm {
  return {
    emailBody: prospect.emailBody ?? "",
    emailSubject: prospect.emailSubject ?? "",
    linkedinNote: prospect.linkedinNote ?? "",
  };
}

type TextForm<F> = { [K in keyof F]: string };

export function changedKeys<F extends TextForm<F>>(a: F, b: F): (keyof F)[] {
  return (Object.keys(a) as (keyof F)[]).filter((key) => a[key] !== b[key]);
}

// A local draft of some of a prospect's fields, kept apart from the live record.
export interface Editor<F extends TextForm<F>> {
  conflicts: Partial<Record<keyof F, string>>;
  form: F;
  id: string;
  saved: F;
  source: ProspectDoc;
}

export function startEditor<F extends TextForm<F>>(
  prospect: ProspectDoc,
  read: (prospect: ProspectDoc) => F
): Editor<F> {
  const form = read(prospect);
  return {
    conflicts: {},
    form,
    id: prospect._id,
    saved: form,
    source: prospect,
  };
}

// Live updates refresh untouched fields. A touched field keeps the draft and,
// when someone else changed it too, records the other value for review.
export function syncEditor<F extends TextForm<F>>(
  editor: Editor<F>,
  prospect: ProspectDoc,
  read: (prospect: ProspectDoc) => F
): Editor<F> {
  const live = read(prospect);
  const form = { ...editor.form };
  const conflicts = { ...editor.conflicts };
  for (const key of Object.keys(live) as (keyof F)[]) {
    const touched = editor.form[key] !== editor.saved[key];
    if (!touched) {
      form[key] = live[key];
    } else if (
      live[key] !== editor.saved[key] &&
      live[key] !== editor.form[key]
    ) {
      conflicts[key] = live[key];
    }
  }
  return { ...editor, conflicts, form, saved: live, source: prospect };
}

export function isDirty<F extends TextForm<F>>(editor: Editor<F> | null) {
  return editor ? changedKeys(editor.form, editor.saved).length > 0 : false;
}

// Typing in a field clears its conflict; "Use that" takes the live value.
export function withField<F extends TextForm<F>, K extends keyof F>(
  editor: Editor<F>,
  key: K,
  value: F[K]
): Editor<F> {
  const conflicts = { ...editor.conflicts };
  delete conflicts[key];
  return { ...editor, conflicts, form: { ...editor.form, [key]: value } };
}

export type FieldSetter = <K extends keyof ProspectForm>(
  key: K,
  value: ProspectForm[K]
) => void;
