import { Icon } from "@/components/ui/icons.tsx";
import { cx } from "@/lib/cx.ts";
import {
  type EmailConfidence,
  STAGE_LABELS,
  type Stage,
} from "@/lib/funnel.ts";
import { CONFIDENCE_LABELS } from "@/lib/leads.ts";
import { type Tone, toneIcon } from "./tones.ts";

export function Badge({
  className,
  icon = true,
  label,
  tone,
}: {
  className?: string;
  icon?: boolean;
  label: string;
  tone: Tone;
}) {
  return (
    <span className={cx("badge", className)} data-tone={tone}>
      {icon ? <Icon name={toneIcon(tone)} size={14} /> : null}
      {label}
    </span>
  );
}

export function StagePill({
  className,
  stage,
}: {
  className?: string;
  stage: Stage;
}) {
  return (
    <Badge className={className} label={STAGE_LABELS[stage]} tone={stage} />
  );
}

const PAINTS = [
  "#2344d5",
  "#0b7269",
  "#b8470f",
  "#6d44bd",
  "#101d4c",
  "#2f6f94",
  "#8a4b2a",
  "#4f5a7c",
  "#3d6b4c",
];

function hash(text: string) {
  let value = 0;
  for (const char of text) {
    value = (value * 31 + (char.codePointAt(0) ?? 0)) % 2_147_483_647;
  }
  return value;
}

const SYMBOLS = /[^\p{L}\p{N}\s]/gu;
const SPACES = /\s+/;

function initials(name: string) {
  const words = name.replace(SYMBOLS, " ").split(SPACES).filter(Boolean);
  const letters =
    words.length > 1
      ? `${words[0][0]}${words[1][0]}`
      : (words[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

// A deterministic tinted square with the firm's initials.
export function FirmMark({ name, slug }: { name: string; slug: string }) {
  return (
    <span
      aria-hidden="true"
      className="firm-mark"
      style={{ background: PAINTS[hash(slug) % PAINTS.length] }}
    >
      {initials(name)}
    </span>
  );
}

const CONFIDENCE_TONE: Record<EmailConfidence, Tone> = {
  "pattern-guess": "sent",
  unverified: "engaged",
  verified: "booked",
};

// Emerald Verified, amber Unverified, slate Pattern.
export function ConfidencePill({
  confidence,
}: {
  confidence: EmailConfidence | undefined;
}) {
  if (!confidence) {
    return null;
  }
  return (
    <span className="badge badge-sm" data-tone={CONFIDENCE_TONE[confidence]}>
      <span className="sr-only">Email confidence: </span>
      {CONFIDENCE_LABELS[confidence]}
    </span>
  );
}
