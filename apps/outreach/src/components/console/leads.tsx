"use client";

import { useMutation } from "convex/react";
import {
  type ChangeEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Figure } from "@/components/ui/figure.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { Segmented } from "@/components/ui/radio-group.tsx";
import { DISPATCH_ORIGIN, type OutreachStatus } from "@/lib/funnel.ts";
import {
  isWaiting,
  LEAD_FILTERS,
  type LeadFilter,
  matchesLeadFilter,
  restoredStatus,
} from "@/lib/leads.ts";
import { api } from "../../../convex/_generated/api.js";
import { DemoRequest } from "./demo-request.tsx";
import { matchesSearch } from "./model.ts";
import { ConfidencePill, FirmMark } from "./stage.tsx";
import {
  extraContactsLabel,
  type OpenSheet,
  type ProspectDoc,
} from "./types.ts";

const NOTICE_MS = 8000;
const OWNER_LED = /owner|family|founder|independent/i;
const STAFF_WORD = /staff|employee|people|person/i;
const INVESTOR = /\bPE\b|private equity|acquir|investor|backed/i;

type Notice =
  | {
      firmName: string;
      id: string;
      kind: "skipped";
      previous: OutreachStatus;
      slug: string;
    }
  | { firmName: string; kind: "restored" }
  | { kind: "failed"; message: string };

export interface LeadsProps {
  error: Error | undefined;
  filter: LeadFilter;
  onClear: () => void;
  onFilter: (filter: LeadFilter) => void;
  onOpen: OpenSheet;
  onQuery: (value: string) => void;
  onRetry: () => void;
  onSetup: () => void;
  prospects: ProspectDoc[] | undefined;
  query: string;
  token: string;
}

export function Leads(props: LeadsProps) {
  const { filter, onQuery, prospects, query, token } = props;
  const setStatus = useMutation(api.outreach.setProspectStatus);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const shown = prospects?.filter(
    (prospect) =>
      matchesLeadFilter(prospect, filter) && matchesSearch(prospect, query)
  );
  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => onQuery(event.target.value),
    [onQuery]
  );

  const change = useCallback(
    async (prospect: ProspectDoc, next: OutreachStatus) => {
      setBusy(prospect._id);
      try {
        await setStatus({
          authToken: token,
          outreachStatus: next,
          prospectId: prospect._id,
        });
        return true;
      } catch {
        setNotice({
          kind: "failed",
          message: `Couldn’t update ${prospect.firmName}. Try again.`,
        });
        return false;
      } finally {
        setBusy(null);
      }
    },
    [setStatus, token]
  );
  const skip = useCallback(
    async (prospect: ProspectDoc) => {
      if (await change(prospect, "skipped")) {
        setNotice({
          firmName: prospect.firmName,
          id: prospect._id,
          kind: "skipped",
          previous: prospect.outreachStatus,
          slug: prospect.firmSlug,
        });
      }
    },
    [change]
  );
  const restore = useCallback(
    async (prospect: ProspectDoc) => {
      if (await change(prospect, restoredStatus(prospect))) {
        setNotice({ firmName: prospect.firmName, kind: "restored" });
      }
    },
    [change]
  );
  const undo = useCallback(async () => {
    if (notice?.kind !== "skipped") {
      return;
    }
    const prospect = prospects?.find((item) => item._id === notice.id);
    if (prospect && (await change(prospect, notice.previous))) {
      setNotice({ firmName: notice.firmName, kind: "restored" });
      // The Undo button goes away; focus follows the firm back into the list.
      const { slug } = notice;
      window.requestAnimationFrame(() =>
        (
          document.getElementById(`lead-${slug}`) ??
          document.getElementById("leads-title")
        )?.focus()
      );
    }
  }, [change, notice, prospects]);
  const dismiss = useCallback(() => setNotice(null), []);

  return (
    <section aria-labelledby="leads-title">
      <div className="bar">
        <div className="bar-title">
          <h1 className="title" id="leads-title" tabIndex={-1}>
            Leads
          </h1>
          <span aria-live="polite" className="total">
            {shown ? (
              <>
                {shown.length}
                <span className="sr-only">
                  {shown.length === 1 ? " lead" : " leads"}
                </span>
              </>
            ) : null}
          </span>
        </div>
        <div className="bar-tools leads-tools">
          <Segmented
            className="segment-wrap"
            label="Show leads"
            onValueChange={props.onFilter}
            options={LEAD_FILTERS}
            value={filter}
          />
          <label className="search">
            <Icon name="search" size={16} />
            <input
              aria-label="Search leads by firm, owner or email"
              autoComplete="off"
              onChange={handleQuery}
              placeholder="Search"
              type="search"
              value={query}
            />
          </label>
        </div>
      </div>
      <NoticeBar notice={notice} onDismiss={dismiss} onUndo={undo} />
      <LeadList
        {...props}
        busy={busy}
        onRestore={restore}
        onSkip={skip}
        shown={shown}
      />
    </section>
  );
}

// A polite, short-lived toast. After a skip the Undo button takes focus,
// because the row the focus was on has just left the list. Focus never
// scrolls: the toast is fixed, and the reader stays where they were.
function NoticeBar({
  notice,
  onDismiss,
  onUndo,
}: {
  notice: Notice | null;
  onDismiss: () => void;
  onUndo: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (notice?.kind === "skipped") {
      undoRef.current?.focus({ preventScroll: true });
    }
    if (!notice || notice.kind === "failed") {
      return;
    }
    const id = window.setTimeout(() => {
      if (bar.current?.contains(document.activeElement)) {
        document.getElementById("leads-title")?.focus({ preventScroll: true });
      }
      onDismiss();
    }, NOTICE_MS);
    return () => window.clearTimeout(id);
  }, [notice, onDismiss]);

  let text = "";
  if (notice?.kind === "skipped") {
    text = `Skipped ${notice.firmName}.`;
  } else if (notice?.kind === "restored") {
    text = `Restored ${notice.firmName} to Leads.`;
  } else if (notice) {
    text = notice.message;
  }
  return (
    <div
      className="notice"
      data-empty={notice ? undefined : true}
      data-tone={notice?.kind === "failed" ? "cancelled" : undefined}
      ref={bar}
      role="status"
    >
      {notice ? (
        <>
          <span>{text}</span>
          {notice.kind === "skipped" ? (
            <button
              className="link"
              onClick={onUndo}
              ref={undoRef}
              type="button"
            >
              Undo
            </button>
          ) : null}
          <button
            aria-label="Dismiss"
            className="btn-icon notice-close press"
            onClick={onDismiss}
            type="button"
          >
            <Icon name="cancelled" size={15} />
          </button>
        </>
      ) : null}
    </div>
  );
}

function LeadList({
  busy,
  error,
  filter,
  onClear,
  onOpen,
  onRestore,
  onRetry,
  onSetup,
  onSkip,
  prospects,
  query,
  shown,
  token,
}: LeadsProps & {
  busy: string | null;
  onRestore: (prospect: ProspectDoc) => void;
  onSkip: (prospect: ProspectDoc) => void;
  shown: ProspectDoc[] | undefined;
}) {
  let body: React.ReactNode;
  if (error && !shown) {
    body = (
      <div className="empty" role="alert">
        Couldn’t load leads.{" "}
        <button className="link" onClick={onRetry} type="button">
          Retry
        </button>
      </div>
    );
  } else if (shown) {
    const nothingWaiting =
      filter === "waiting" &&
      !query.trim() &&
      !prospects?.some((prospect) => isWaiting(prospect));
    if (nothingWaiting) {
      body = (
        <div className="empty">
          <Figure className="empty-figure" />
          <p className="row-strong">No leads waiting</p>
          <p className="meta">
            Agents add researched firms through the Agent API in Setup.
          </p>
          <button className="btn press" onClick={onSetup} type="button">
            <Icon name="setup" size={16} />
            Open Agent API setup
          </button>
        </div>
      );
    } else if (shown.length === 0) {
      body = (
        <div className="empty">
          No leads match.{" "}
          <button className="link" onClick={onClear} type="button">
            Clear filters
          </button>
        </div>
      );
    } else {
      body = (
        <ul aria-labelledby="leads-title" className="leads">
          {shown.map((prospect) => (
            <LeadRow
              busy={busy === prospect._id}
              key={prospect._id}
              onOpen={onOpen}
              onRestore={onRestore}
              onSkip={onSkip}
              prospect={prospect}
              token={token}
            />
          ))}
        </ul>
      );
    }
  } else {
    body = (
      <ul aria-busy="true" aria-label="Loading leads" className="leads">
        {[0, 1, 2].map((index) => (
          <li className="lead" key={index}>
            <span className="lead-firm">
              <span className="skeleton firm-mark" />
              <span className="skeleton h-3 w-32" />
            </span>
            <span className="skeleton h-3 w-48" />
          </li>
        ))}
      </ul>
    );
  }
  return <div className="panel data-panel">{body}</div>;
}

function placeLine(prospect: ProspectDoc) {
  const staff = prospect.staffCount?.trim();
  const staffLabel =
    staff && !STAFF_WORD.test(staff) ? `${staff} staff` : staff;
  return [prospect.location?.trim(), staffLabel].filter(Boolean).join(" · ");
}

function OwnershipChip({ flag }: { flag: string | undefined }) {
  const text = flag?.trim();
  if (!text) {
    return null;
  }
  if (OWNER_LED.test(text) && !INVESTOR.test(text)) {
    return (
      <span className="badge badge-sm" data-tone="past" title={text}>
        Owner-led
      </span>
    );
  }
  return (
    <span className="badge badge-sm" data-tone="engaged" title={text}>
      PE flag
      <span className="sr-only">: {text}</span>
    </span>
  );
}

function LeadRow({
  busy,
  onOpen,
  onRestore,
  onSkip,
  prospect,
  token,
}: {
  busy: boolean;
  onOpen: OpenSheet;
  onRestore: (prospect: ProspectDoc) => void;
  onSkip: (prospect: ProspectDoc) => void;
  prospect: ProspectDoc;
  token: string;
}) {
  const { firmName, firmSlug } = prospect;
  const skipped = prospect.outreachStatus === "skipped";
  const open = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      onOpen({ kind: "firm", slug: firmSlug }, event.currentTarget),
    [firmSlug, onOpen]
  );
  const review = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      onOpen(
        { kind: "firm", section: "send", slug: firmSlug },
        event.currentTarget
      ),
    [firmSlug, onOpen]
  );
  const skip = useCallback(() => onSkip(prospect), [onSkip, prospect]);
  const restore = useCallback(() => onRestore(prospect), [onRestore, prospect]);
  const nameId = `lead-${firmSlug}`;
  const place = placeLine(prospect);
  const owner = prospect.owner.trim();
  const email = prospect.email.trim();
  const role = prospect.jobRole?.trim();
  const pain = prospect.painPoint?.trim();
  const savings = prospect.savingsEstimate?.trim();
  const extra = extraContactsLabel(prospect);

  return (
    <li className="lead">
      <div className="lead-firm">
        <FirmMark name={firmName} slug={firmSlug} />
        <div className="min-w-0">
          <button
            className="stretch row-name"
            id={nameId}
            onClick={open}
            type="button"
          >
            {firmName}
          </button>
          {place ? <span className="row-sub">{place}</span> : null}
          <span className="lead-chips">
            <OwnershipChip flag={prospect.ownershipFlag} />
          </span>
        </div>
      </div>
      <div className="lead-evidence">
        {owner || email ? (
          <span className="lead-contact">
            {owner ? <span className="row-strong">{owner}</span> : null}
            {email ? (
              <span className="break-anywhere text-muted">{email}</span>
            ) : null}
            {email ? (
              <ConfidencePill confidence={prospect.emailConfidence} />
            ) : null}
            {extra ? <span className="meta text-muted">{extra}</span> : null}
          </span>
        ) : null}
        {role ? <span className="lead-role">Hiring: {role}</span> : null}
        {pain ? <q className="lead-pain">{pain}</q> : null}
        <span className="lead-chips">
          {savings ? (
            <span className="badge badge-sm" data-tone="sent">
              {savings}
              <span className="sr-only"> estimated savings</span>
            </span>
          ) : null}
          {prospect.prototypeLive ? (
            <a
              className="badge badge-sm raised"
              data-tone="booked"
              href={`${DISPATCH_ORIGIN}/${encodeURIComponent(firmSlug)}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              Demo live
              <Icon name="external" size={12} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <DemoRequest
              describedBy={nameId}
              prospect={prospect}
              token={token}
            />
          )}
        </span>
      </div>
      <div className="lead-actions raised">
        {skipped ? (
          <button
            aria-busy={busy || undefined}
            aria-describedby={nameId}
            className="btn press"
            disabled={busy}
            onClick={restore}
            type="button"
          >
            Restore
          </button>
        ) : (
          <>
            <button
              aria-describedby={nameId}
              className="btn btn-primary press"
              onClick={review}
              type="button"
            >
              Review & Send
            </button>
            <button
              aria-busy={busy || undefined}
              aria-describedby={nameId}
              className="btn-quiet press"
              disabled={busy}
              onClick={skip}
              type="button"
            >
              Skip
            </button>
          </>
        )}
      </div>
    </li>
  );
}
