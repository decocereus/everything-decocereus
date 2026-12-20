// Pure lead-queue and outreach-email helpers shared by the console and its tests.
import {
  DISPATCH_ORIGIN,
  type EmailConfidence,
  type OutreachStatus,
  type Progress,
  type Prospect,
  trackedUrl,
} from "./funnel.ts";

export const LEAD_FILTERS = [
  { label: "All waiting", value: "waiting" },
  { label: "Ready to send", value: "ready" },
  { label: "Needs review", value: "review" },
  { label: "Skipped", value: "skipped" },
] as const;
export type LeadFilter = (typeof LEAD_FILTERS)[number]["value"];

type Draftable = Pick<
  Prospect,
  "email" | "emailBody" | "emailSubject" | "outreachStatus"
>;

function filled(value: string | undefined) {
  return Boolean(value?.trim());
}

export function hasDraft(
  prospect: Pick<Prospect, "emailBody" | "emailSubject">
) {
  return filled(prospect.emailSubject) && filled(prospect.emailBody);
}

export function isWaiting(prospect: Pick<Prospect, "outreachStatus">) {
  return (
    prospect.outreachStatus === "lead" || prospect.outreachStatus === "draft"
  );
}

// A draft with a recipient, subject and body can go out as is.
export function isReady(prospect: Draftable) {
  return (
    prospect.outreachStatus === "draft" &&
    filled(prospect.email) &&
    hasDraft(prospect)
  );
}

export function matchesLeadFilter(prospect: Draftable, filter: LeadFilter) {
  switch (filter) {
    case "ready":
      return isReady(prospect);
    case "review":
      return isWaiting(prospect) && !isReady(prospect);
    case "skipped":
      return prospect.outreachStatus === "skipped";
    default:
      return isWaiting(prospect);
  }
}

// The Leads badge: distinct waiting firms, before search or filters.
export function waitingCount(
  prospects: readonly Pick<Prospect, "firmSlug" | "outreachStatus">[]
) {
  const slugs = new Set<string>();
  for (const prospect of prospects) {
    if (isWaiting(prospect)) {
      slugs.add(prospect.firmSlug);
    }
  }
  return slugs.size;
}

// Where a skipped firm goes back to when restored without a remembered status.
export function restoredStatus(
  prospect: Pick<Prospect, "emailBody" | "emailSubject">
): OutreachStatus {
  return hasDraft(prospect) ? "draft" : "lead";
}

// Pipeline is outreach in motion: sent, or anything the firm did on its page.
export function isActiveOutreach(
  prospect: Pick<Prospect, "outreachStatus">,
  progress: Progress | undefined
) {
  return (
    prospect.outreachStatus === "sent" ||
    Boolean(
      progress?.viewed ||
        progress?.engaged ||
        progress?.clicked ||
        progress?.booked
    )
  );
}

export interface DemoCohort {
  booked: number;
  engaged: number;
  sent: number;
}

// Sent firms split by whether their prototype was live, to see whether building demos pays.
// A booking or CTA click counts as engaged too, so each count is "got at least this far".
export function demoSplit(
  prospects: readonly Pick<
    Prospect,
    "firmSlug" | "outreachStatus" | "prototypeLive"
  >[],
  progress: Map<string, Progress>
): { withDemo: DemoCohort; withoutDemo: DemoCohort } {
  const withDemo = { booked: 0, engaged: 0, sent: 0 };
  const withoutDemo = { booked: 0, engaged: 0, sent: 0 };
  const seen = new Set<string>();
  for (const prospect of prospects) {
    if (prospect.outreachStatus !== "sent" || seen.has(prospect.firmSlug)) {
      continue;
    }
    seen.add(prospect.firmSlug);
    const cohort = prospect.prototypeLive ? withDemo : withoutDemo;
    const firm = progress.get(prospect.firmSlug);
    cohort.sent += 1;
    if (firm?.engaged || firm?.clicked || firm?.booked) {
      cohort.engaged += 1;
    }
    if (firm?.booked) {
      cohort.booked += 1;
    }
  }
  return { withDemo, withoutDemo };
}

export const CONFIDENCE_LABELS: Record<EmailConfidence, string> = {
  "pattern-guess": "Pattern",
  unverified: "Unverified",
  verified: "Verified",
};

const SPECIAL = /[.*+?^${}()|[\]\\]/g;

function escapeRegex(text: string) {
  return text.replace(SPECIAL, "\\$&");
}

// The firm's page URL, with an optional ?s=<touch>, not part of a longer path or slug.
function pageUrlPattern(slug: string) {
  return new RegExp(
    `${escapeRegex(`${DISPATCH_ORIGIN}/${slug}`)}(\\?s=[A-Za-z0-9_-]+)?(?![A-Za-z0-9_/?#-])`,
    "g"
  );
}

// Agents write the bare page URL; the email carries the first-email tracked link instead.
// A URL that already names its touch keeps it.
export function withTrackedUrl(body: string, slug: string): string {
  return body.replace(
    pageUrlPattern(slug),
    (match, query: string | undefined) =>
      query ? match : trackedUrl(slug, "e1")
  );
}

export interface Segment {
  start: number;
  text: string;
  url?: string;
}

// Splits text around the firm's page links, so they can be drawn as links.
export function linkSegments(text: string, slug: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(pageUrlPattern(slug))) {
    const start = match.index ?? 0;
    if (start > last) {
      segments.push({ start: last, text: text.slice(last, start) });
    }
    segments.push({ start, text: match[0], url: match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) {
    segments.push({ start: last, text: text.slice(last) });
  }
  return segments;
}

export function mailtoUrl({
  body,
  email,
  subject,
}: {
  body: string;
  email: string;
  subject: string;
}): string {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function recipient(prospect: Pick<Prospect, "email" | "owner">) {
  const email = prospect.email.trim();
  const owner = prospect.owner.trim();
  return owner ? `${owner} <${email}>` : email;
}

const BLANK_LINES = /\n\s*\n/g;

// Paragraphs split on blank lines, each with its offset for a stable key.
export function splitParagraphs(text: string): Segment[] {
  const result: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(BLANK_LINES)) {
    const start = match.index ?? 0;
    result.push({ start: last, text: text.slice(last, start) });
    last = start + match[0].length;
  }
  result.push({ start: last, text: text.slice(last) });
  return result.filter((part) => part.text.trim());
}

// Only http(s) becomes a link.
export function httpHref(url: string | undefined): string | undefined {
  if (!(url && URL.canParse(url))) {
    return;
  }
  const parsed = new URL(url);
  return parsed.protocol === "https:" || parsed.protocol === "http:"
    ? parsed.href
    : undefined;
}

const CLOUD_HOST = /\.convex\.cloud\/?$/;

// HTTP actions live on the deployment's .convex.site origin, next to its .convex.cloud client URL.
export function agentApiBase(convexUrl: string) {
  return `${convexUrl.replace(CLOUD_HOST, ".convex.site")}/api`;
}

// Points the agent at its local config. No credential ever reaches the browser or clipboard.
export function agentInstructions(base: string) {
  return `Read credentials locally from \`~/.config/decocereus-outreach/config.json\`. Use the API at \`${base}\`. Never print credentials. Check \`GET /prospects\` first. Use Treg to find established businesses and startups with steady demand and costly manual work. Prioritize US service operators and startups with field or back-office operations. Find the person who owns the workflow. Preserve skipped firms, sent records and manual edits. Use \`POST /prospects/upsert\` for leads and \`PATCH /prospects\` for corrections. Include source, owner, email confidence, job post, staff size, pain quote, savings estimate, email draft and LinkedIn note when available. Leave drafts for my review.`;
}
