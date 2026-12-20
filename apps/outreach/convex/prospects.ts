// Parses prospect JSON from the agent API and merges it into stored rows. Pure, so the tests run it directly.
import {
  type EmailConfidence,
  OUTREACH_STATUSES,
  type OutreachStatus,
  SLUG_PATTERN,
} from "../src/lib/funnel.ts";
import type { Doc } from "./_generated/dataModel.js";

export const TEXT_LIMITS = {
  companyWebsite: 500,
  email: 320,
  emailBody: 10_000,
  emailSubject: 300,
  firmName: 200,
  jobPostUrl: 1000,
  jobRole: 200,
  linkedinNote: 2000,
  linkedinUrl: 500,
  location: 200,
  notes: 10_000,
  owner: 200,
  ownershipFlag: 200,
  painPoint: 4000,
  prepNotes: 10_000,
  savingsEstimate: 100,
  source: 40,
  sourceBatch: 40,
  staffCount: 50,
} as const;
type TextKey = keyof typeof TEXT_LIMITS;

// These end up as hrefs.
const URL_KEYS = new Set<string>([
  "companyWebsite",
  "jobPostUrl",
  "linkedinUrl",
]);
// Stored as "" rather than missing, so clearing one writes "".
const REQUIRED_TEXT = new Set<string>(["email", "notes", "owner"]);
const TIME_KEYS = ["repliedAt", "sentAt"] as const;
const CHANNELS = ["email", "linkedin"] as const;
const CONFIDENCE = ["verified", "unverified", "pattern-guess"] as const;
// What GET /api/prospects returns beyond the row, so a fetched prospect can be sent back as is.
const IGNORED = new Set([
  "_creationTime",
  "_id",
  "booking",
  "createdAt",
  "progress",
  "stage",
  "updatedAt",
]);
// Epoch milliseconds; anything smaller is almost surely seconds.
const MIN_EPOCH_MS = 1_000_000_000_000;
export const MAX_UPSERT = 100;

export interface ProspectInput {
  channel?: "email" | "linkedin";
  companyWebsite?: string;
  demoRequested?: boolean;
  email?: string;
  emailBody?: string;
  emailConfidence?: EmailConfidence;
  emailSubject?: string;
  firmName?: string;
  firmSlug: string;
  jobPostUrl?: string;
  jobRole?: string;
  linkedinNote?: string;
  linkedinUrl?: string;
  location?: string;
  notes?: string;
  outreachStatus?: OutreachStatus;
  owner?: string;
  ownershipFlag?: string;
  painPoint?: string;
  prepNotes?: string;
  prototypeLive?: boolean;
  repliedAt?: number;
  savingsEstimate?: string;
  sentAt?: number;
  source?: string;
  sourceBatch?: string;
  staffCount?: string;
}
type FieldKey = Exclude<keyof ProspectInput, "firmSlug">;

type Parsed<T> = { ok: true; value: T } | { error: string; ok: false };

export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

function oneOf<T extends string>(values: readonly T[], value: unknown) {
  return values.find((item) => item === value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTextKey(key: string): key is TextKey {
  return Object.hasOwn(TEXT_LIMITS, key);
}

// One non-empty field's value, or an error.
function parseField(key: string, raw: unknown): Parsed<unknown> {
  if (isTextKey(key)) {
    if (typeof raw !== "string") {
      return { error: `${key}: must be a string`, ok: false };
    }
    const value = raw.trim();
    if (value.length > TEXT_LIMITS[key]) {
      return {
        error: `${key}: at most ${TEXT_LIMITS[key]} characters`,
        ok: false,
      };
    }
    if (URL_KEYS.has(key) && !isHttpUrl(value)) {
      return { error: `${key}: must be an http(s) URL`, ok: false };
    }
    return { ok: true, value };
  }
  if (
    key === "channel" ||
    key === "outreachStatus" ||
    key === "emailConfidence"
  ) {
    const values = {
      channel: CHANNELS,
      emailConfidence: CONFIDENCE,
      outreachStatus: OUTREACH_STATUSES,
    }[key];
    const value = oneOf<string>(values, raw);
    return value
      ? { ok: true, value }
      : { error: `${key}: one of ${values.join(", ")}`, ok: false };
  }
  if (key === "demoRequested" || key === "prototypeLive") {
    return typeof raw === "boolean"
      ? { ok: true, value: raw }
      : { error: `${key}: must be a boolean`, ok: false };
  }
  if (oneOf(TIME_KEYS, key)) {
    return typeof raw === "number" &&
      Number.isFinite(raw) &&
      raw >= MIN_EPOCH_MS
      ? { ok: true, value: Math.round(raw) }
      : { error: `${key}: must be epoch milliseconds`, ok: false };
  }
  return { error: `${key}: unknown field`, ok: false };
}

const KNOWN = new Set<string>([
  ...Object.keys(TEXT_LIMITS),
  ...TIME_KEYS,
  "channel",
  "demoRequested",
  "emailConfidence",
  "outreachStatus",
  "prototypeLive",
]);
const UNCLEARABLE = new Set(["channel", "firmName", "outreachStatus"]);

// null or "": upsert skips the field, PATCH (clearable) clears it.
function emptyField(key: string, clearable: boolean): Parsed<boolean> {
  if (!KNOWN.has(key)) {
    return { error: `${key}: unknown field`, ok: false };
  }
  if (clearable && UNCLEARABLE.has(key)) {
    return { error: `${key}: cannot be cleared`, ok: false };
  }
  return { ok: true, value: clearable };
}

// Upsert reads null and "" as "not given". PATCH (clearable) reads them as "clear this field".
// Unknown keys are refused so a typo never vanishes silently.
export function parseProspect(
  body: unknown,
  { clearable = false } = {}
): Parsed<{ clear: FieldKey[]; input: ProspectInput }> {
  if (!isObject(body)) {
    return { error: "expected a JSON object", ok: false };
  }
  const { firmSlug } = body;
  if (!(typeof firmSlug === "string" && SLUG_PATTERN.test(firmSlug))) {
    return { error: "firmSlug: must match ^[a-z0-9-]{1,80}$", ok: false };
  }
  const fields: Record<string, unknown> = {};
  const clear: FieldKey[] = [];
  for (const [key, raw] of Object.entries(body)) {
    if (key === "firmSlug" || IGNORED.has(key)) {
      continue;
    }
    if (raw === null || (typeof raw === "string" && !raw.trim())) {
      const cleared = emptyField(key, clearable);
      if (!cleared.ok) {
        return cleared;
      }
      if (cleared.value) {
        clear.push(key as FieldKey);
      }
      continue;
    }
    const parsed = parseField(key, raw);
    if (!parsed.ok) {
      return parsed;
    }
    fields[key] = parsed.value;
  }
  const input = { ...fields, firmSlug } as ProspectInput;
  return { ok: true, value: { clear, input } };
}

// Either one prospect or { prospects: [...], overwrite }.
export function parseUpsert(
  body: unknown
): Parsed<{ overwrite: boolean; prospects: ProspectInput[] }> {
  if (!isObject(body)) {
    return { error: "expected a JSON object", ok: false };
  }
  const { overwrite = false, prospects, ...single } = body;
  if (typeof overwrite !== "boolean") {
    return { error: "overwrite: must be a boolean", ok: false };
  }
  const items = Array.isArray(prospects) ? prospects : [single];
  if (prospects !== undefined && !Array.isArray(prospects)) {
    return { error: "prospects: must be an array", ok: false };
  }
  if (items.length > MAX_UPSERT) {
    return { error: `prospects: at most ${MAX_UPSERT} per call`, ok: false };
  }
  const parsed: ProspectInput[] = [];
  for (const [index, item] of items.entries()) {
    const result = parseProspect(item);
    if (!result.ok) {
      const where = Array.isArray(prospects) ? `prospects[${index}].` : "";
      return { error: `${where}${result.error}`, ok: false };
    }
    parsed.push(result.value.input);
  }
  return { ok: true, value: { overwrite, prospects: parsed } };
}

type ProspectRow = Omit<Doc<"prospects">, "_creationTime" | "_id">;
type ProspectPatch = Partial<ProspectRow>;

function hasEmailDraft(row: Partial<ProspectRow>) {
  return Boolean(row.emailSubject?.trim() && row.emailBody?.trim());
}

function isEmpty(value: unknown) {
  return value === undefined || (typeof value === "string" && !value.trim());
}

// A live demo answers the request for one.
export function settleDemoRequest<T extends Partial<ProspectRow>>(
  row: Partial<ProspectRow>,
  patch: T
): T {
  const merged = { ...row, ...patch };
  return merged.prototypeLive && merged.demoRequested
    ? { ...patch, demoRequested: false }
    : patch;
}

// A status only moves forward unless overwrite says otherwise: lead → draft → sent → skipped.
const STATUS_RANK: Record<OutreachStatus, number> = {
  draft: 1,
  lead: 0,
  sent: 2,
  skipped: 3,
};

export function newProspect(input: ProspectInput, now: number): ProspectRow {
  const { firmName, firmSlug, ...fields } = input;
  const outreachStatus =
    input.outreachStatus ?? (hasEmailDraft(input) ? "draft" : "lead");
  return settleDemoRequest(
    {},
    {
      ...fields,
      channel: input.channel ?? "email",
      createdAt: now,
      email: input.email ?? "",
      firmName: firmName ?? "",
      firmSlug,
      notes: input.notes ?? "",
      outreachStatus,
      owner: input.owner ?? "",
      sentAt: outreachStatus === "sent" ? (input.sentAt ?? now) : input.sentAt,
      source: input.source ?? "treg",
      updatedAt: now,
    }
  );
}

// What an upsert changes on an existing row; empty when nothing would.
// Default: fill blanks only, and move the status forward only.
// overwrite: write every field given. sentAt is never dropped either way.
export function mergeProspect(
  existing: ProspectRow,
  input: ProspectInput,
  overwrite: boolean,
  now: number
): ProspectPatch {
  const patch: Record<string, unknown> = {};
  const current: Record<string, unknown> = existing;
  for (const [key, value] of Object.entries(input)) {
    if (
      key === "firmSlug" ||
      key === "outreachStatus" ||
      value === undefined ||
      current[key] === value
    ) {
      continue;
    }
    if (overwrite || isEmpty(current[key])) {
      patch[key] = value;
    }
  }
  const merged = { ...existing, ...patch };
  const requested = input.outreachStatus;
  if (requested) {
    if (
      requested !== existing.outreachStatus &&
      (overwrite ||
        STATUS_RANK[requested] > STATUS_RANK[existing.outreachStatus])
    ) {
      patch.outreachStatus = requested;
    }
  } else if (existing.outreachStatus === "lead" && hasEmailDraft(merged)) {
    // Same default as a new row: a lead with a written email is ready to send.
    patch.outreachStatus = "draft";
  }
  if (patch.outreachStatus === "sent" && merged.sentAt === undefined) {
    patch.sentAt = now;
  }
  return settleDemoRequest(existing, patch as ProspectPatch);
}

// PATCH writes what it is given and clears what it is told to.
export function patchProspect(
  existing: ProspectRow,
  input: ProspectInput,
  clear: readonly FieldKey[],
  now: number
): ProspectPatch {
  const { firmSlug: _slug, ...fields } = input;
  const patch: Record<string, unknown> = { ...fields };
  for (const key of clear) {
    patch[key] = REQUIRED_TEXT.has(key) ? "" : undefined;
  }
  const status = input.outreachStatus;
  const touchesSentAt = "sentAt" in input || clear.includes("sentAt");
  if (status === "sent" && existing.sentAt === undefined && !touchesSentAt) {
    patch.sentAt = now;
  }
  return settleDemoRequest(existing, patch as ProspectPatch);
}
