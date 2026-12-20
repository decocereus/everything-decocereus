"use client";

import { type ChangeEvent, useCallback, useId } from "react";
import { Segmented } from "@/components/ui/radio-group.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import type { Channel, EmailConfidence, OutreachStatus } from "@/lib/funnel.ts";
import {
  CHANNELS,
  CONFIDENCES,
  FIELD_LABELS,
  type FieldSetter,
  type ProspectForm,
  STATUSES,
} from "./prospect-draft.ts";

type TextKey = Exclude<
  keyof ProspectForm,
  "channel" | "emailConfidence" | "outreachStatus" | "prototypeLive"
>;

const TEXT_KEYS = new Set<string>([
  "companyWebsite",
  "email",
  "jobPostUrl",
  "jobRole",
  "linkedinUrl",
  "location",
  "owner",
  "ownershipFlag",
  "painPoint",
  "prepNotes",
  "savingsEstimate",
  "staffCount",
] satisfies TextKey[]);

function isTextKey(name: string): name is TextKey {
  return TEXT_KEYS.has(name);
}

interface TextOptions {
  full?: boolean;
  inputMode?: "email" | "url";
  placeholder?: string;
  type?: string;
}

// The labelled inputs for a prospect's facts in the dossier editor.
export function ProspectFields({
  conflicts,
  form,
  onField,
  onUseConflict,
}: {
  conflicts?: Partial<Record<keyof ProspectForm, string>>;
  form: ProspectForm;
  onField: FieldSetter;
  onUseConflict?: (key: keyof ProspectForm) => void;
}) {
  const prefix = useId();
  const handleText = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = event.currentTarget;
      if (isTextKey(name)) {
        onField(name, value);
      }
    },
    [onField]
  );
  const handleChannel = useCallback(
    (value: Channel) => onField("channel", value),
    [onField]
  );
  const handleStatus = useCallback(
    (value: OutreachStatus) => onField("outreachStatus", value),
    [onField]
  );
  const handleConfidence = useCallback(
    (value: EmailConfidence | "") => onField("emailConfidence", value),
    [onField]
  );
  const handleLive = useCallback(
    (live: boolean) => onField("prototypeLive", live ? "yes" : "no"),
    [onField]
  );
  const conflict = (key: keyof ProspectForm) =>
    conflicts?.[key] === undefined ? null : (
      <Conflict
        field={key}
        onUse={onUseConflict}
        value={conflicts[key] ?? ""}
      />
    );
  const text = (key: TextKey, { full, ...extra }: TextOptions = {}) => (
    <div className={full ? "field full" : "field"}>
      <label htmlFor={`${prefix}-${key}`}>{FIELD_LABELS[key]}</label>
      <input
        autoComplete="off"
        className="input"
        id={`${prefix}-${key}`}
        name={key}
        onChange={handleText}
        value={form[key]}
        {...extra}
      />
      {conflict(key)}
    </div>
  );
  const area = (key: TextKey, rows: number) => (
    <div className="field full">
      <label htmlFor={`${prefix}-${key}`}>{FIELD_LABELS[key]}</label>
      <textarea
        className="input"
        id={`${prefix}-${key}`}
        name={key}
        onChange={handleText}
        rows={rows}
        value={form[key]}
      />
      {conflict(key)}
    </div>
  );
  const choice = <T extends string>(
    key: keyof ProspectForm,
    options: readonly { label: string; value: T }[],
    value: T,
    onChange: (value: T) => void
  ) => (
    <div className="field full">
      <span className="field-label" id={`${prefix}-${key}`}>
        {FIELD_LABELS[key]}
      </span>
      <Segmented
        className="segment-wrap"
        labelledBy={`${prefix}-${key}`}
        onValueChange={onChange}
        options={options}
        value={value}
      />
      {conflict(key)}
    </div>
  );
  return (
    <div className="fields">
      {choice("outreachStatus", STATUSES, form.outreachStatus, handleStatus)}
      {text("owner")}
      {text("email", { inputMode: "email", type: "email" })}
      {choice(
        "emailConfidence",
        CONFIDENCES,
        form.emailConfidence,
        handleConfidence
      )}
      {text("location", { placeholder: "e.g. San Ramon, CA" })}
      {text("staffCount", { placeholder: "e.g. ~30" })}
      {text("jobRole", { placeholder: "e.g. Dispatcher" })}
      {text("jobPostUrl", { inputMode: "url", placeholder: "https://" })}
      {text("ownershipFlag", {
        placeholder: "e.g. Owner-led, or PE-backed since 2024",
      })}
      {text("savingsEstimate", { placeholder: "e.g. ~$34k/yr" })}
      {text("companyWebsite", { inputMode: "url", placeholder: "https://" })}
      {text("linkedinUrl", { inputMode: "url", placeholder: "https://" })}
      <div className="field">
        <span className="field-label">Channel</span>
        <Segmented
          label="Channel"
          onValueChange={handleChannel}
          options={CHANNELS}
          value={form.channel}
        />
        {conflict("channel")}
      </div>
      <div className="field">
        <span className="field-label">Prototype</span>
        <Switch
          checked={form.prototypeLive === "yes"}
          label="Demo page is live"
          onCheckedChange={handleLive}
        />
        {conflict("prototypeLive")}
      </div>
      {area("painPoint", 3)}
      {area("prepNotes", 5)}
    </div>
  );
}

function Conflict({
  field,
  onUse,
  value,
}: {
  field: keyof ProspectForm;
  onUse?: (key: keyof ProspectForm) => void;
  value: string;
}) {
  const use = useCallback(() => onUse?.(field), [field, onUse]);
  return (
    <span className="conflict" role="status">
      Changed elsewhere to “{value || "empty"}”.{" "}
      {onUse ? (
        <button className="link" onClick={use} type="button">
          Use that
        </button>
      ) : null}
    </span>
  );
}
