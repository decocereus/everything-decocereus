"use client";

import { type ChangeEvent, type MouseEvent, useCallback } from "react";
import { Figure } from "@/components/ui/figure.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { Hint } from "@/components/ui/tooltip.tsx";
import { journey, placeLabel } from "@/lib/events.ts";
import {
  FUNNEL_STAGES,
  type FunnelCell,
  type FunnelStage,
  type Progress,
  STAGE_LABELS,
  stageOf,
  type Touch,
} from "@/lib/funnel.ts";
import { type DemoCohort, demoSplit } from "@/lib/leads.ts";
import {
  fullDateTime,
  relativeDay,
  relativeTime,
  timeLabel,
  ZONE_SHORT,
} from "@/lib/time.ts";
import { matchesSearch } from "./model.ts";
import { OutreachSplit } from "./outreach-split.tsx";
import { FirmMark, StagePill } from "./stage.tsx";
import {
  type BookingDoc,
  extraContactsLabel,
  type OpenSheet,
  type ProspectDoc,
} from "./types.ts";

function explain(cell: FunnelCell, index: number) {
  if (index === 0) {
    return `${cell.count} ${cell.count === 1 ? "firm" : "firms"} marked sent. Sent has no earlier step.`;
  }
  const previous = STAGE_LABELS[FUNNEL_STAGES[index - 1]];
  if (!cell.denominator) {
    return `No ${previous} firms yet, so there is no rate.`;
  }
  return `${cell.numerator} of ${cell.denominator} ${previous} firms reached ${cell.label}.`;
}

function FunnelCards({
  cells,
  filter,
  onFilter,
}: {
  cells: FunnelCell[] | undefined;
  filter: FunnelStage | null;
  onFilter: (stage: FunnelStage) => void;
}) {
  return (
    <div aria-busy={!cells || undefined} className="cards">
      {FUNNEL_STAGES.map((stage, index) => {
        const cell = cells?.[index];
        return (
          <FunnelCard
            cell={cell}
            index={index}
            key={stage}
            onFilter={onFilter}
            pressed={filter === stage}
            stage={stage}
          />
        );
      })}
    </div>
  );
}

function FunnelCard({
  cell,
  index,
  onFilter,
  pressed,
  stage,
}: {
  cell: FunnelCell | undefined;
  index: number;
  onFilter: (stage: FunnelStage) => void;
  pressed: boolean;
  stage: FunnelStage;
}) {
  const handleClick = useCallback(() => onFilter(stage), [onFilter, stage]);
  const explanation = cell ? explain(cell, index) : "Loading";
  const button = (
    <button
      aria-label={
        cell
          ? `${STAGE_LABELS[stage]}: ${cell.count}. ${explanation}`
          : `${STAGE_LABELS[stage]}: loading`
      }
      aria-pressed={pressed}
      className="metric press"
      data-stage={stage}
      onClick={handleClick}
      type="button"
    >
      <span className="metric-label">
        <Icon name={stage} size={18} />
        <span className="truncate">{STAGE_LABELS[stage]}</span>
      </span>
      <span className="metric-row">
        {cell ? (
          <span className="metric-total">{cell.count}</span>
        ) : (
          <span className="skeleton metric-skeleton" />
        )}
        {index > 0 && cell ? <span className="rate">{cell.rate}</span> : null}
      </span>
    </button>
  );
  return cell ? <Hint label={explanation}>{button}</Hint> : button;
}

function cohortLine({ booked, engaged, sent }: DemoCohort) {
  return `${sent} sent · ${engaged} engaged · ${booked} booked`;
}

// Is building a demo worth it? Shown once something has been sent.
function DemoSplit({
  progress,
  prospects,
}: {
  progress: Map<string, Progress> | undefined;
  prospects: ProspectDoc[] | undefined;
}) {
  if (!(prospects && progress)) {
    return null;
  }
  const { withDemo, withoutDemo } = demoSplit(prospects, progress);
  if (withDemo.sent + withoutDemo.sent === 0) {
    return null;
  }
  return (
    <dl aria-label="Demo versus no demo" className="demo-split">
      <div>
        <dt>With demo</dt>
        <dd>{cohortLine(withDemo)}</dd>
      </div>
      <div>
        <dt>Without demo</dt>
        <dd>{cohortLine(withoutDemo)}</dd>
      </div>
    </dl>
  );
}

export interface PipelineProps {
  error: Error | undefined;
  filter: FunnelStage | null;
  funnel: FunnelCell[] | undefined;
  hideBots: boolean;
  nextCalls: Map<string, BookingDoc>;
  now: number;
  onClear: () => void;
  onFilter: (stage: FunnelStage) => void;
  onHideBots: (value: boolean) => void;
  onLeads: () => void;
  onOpen: OpenSheet;
  onQuery: (value: string) => void;
  onRetry: () => void;
  onTouch: (slug: string, touch: Touch) => void;
  progress: Map<string, Progress> | undefined;
  prospects: ProspectDoc[] | undefined;
  query: string;
  token: string;
  touchFor: (prospect: ProspectDoc) => Touch;
}

export function Pipeline(props: PipelineProps) {
  const { filter, funnel, onClear, onQuery, prospects, query } = props;
  const cell = filter ? funnel?.find((item) => item.stage === filter) : null;
  const shown = prospects?.filter(
    (prospect) =>
      (!cell || cell.firms.has(prospect.firmSlug)) &&
      matchesSearch(prospect, query)
  );
  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => onQuery(event.target.value),
    [onQuery]
  );

  return (
    <>
      <FunnelCards cells={funnel} filter={filter} onFilter={props.onFilter} />
      <DemoSplit progress={props.progress} prospects={prospects} />
      <section aria-labelledby="pipeline-title" className="section-gap">
        <div className="bar">
          <div className="bar-title">
            <h1 className="title" id="pipeline-title" tabIndex={-1}>
              Prospects
            </h1>
            <span aria-live="polite" className="total">
              {shown ? (
                <>
                  {shown.length}
                  <span className="sr-only">
                    {shown.length === 1 ? " prospect" : " prospects"}
                  </span>
                </>
              ) : null}
            </span>
            {filter ? (
              <button
                aria-label={`Clear ${STAGE_LABELS[filter]} filter`}
                className="badge badge-button press"
                data-tone={filter}
                onClick={onClear}
                type="button"
              >
                {STAGE_LABELS[filter]}
                <Icon name="cancelled" size={13} />
              </button>
            ) : null}
          </div>
          <div className="bar-tools">
            <Switch
              checked={props.hideBots}
              label="Hide bots & tests"
              onCheckedChange={props.onHideBots}
            />
            <label className="search">
              <Icon name="search" size={16} />
              <input
                aria-label="Search prospects by firm, owner or email"
                autoComplete="off"
                onChange={handleQuery}
                placeholder="Search"
                type="search"
                value={query}
              />
            </label>
          </div>
        </div>
        <ProspectTable {...props} shown={shown} />
      </section>
    </>
  );
}

function ProspectTable({
  error,
  nextCalls,
  now,
  onClear,
  onLeads,
  onOpen,
  onRetry,
  onTouch,
  progress,
  prospects,
  shown,
  token,
  touchFor,
}: PipelineProps & { shown: ProspectDoc[] | undefined }) {
  let body: React.ReactNode;
  if (error && !shown) {
    body = (
      <div className="empty" role="alert">
        Couldn’t load prospects.{" "}
        <button className="link" onClick={onRetry} type="button">
          Retry
        </button>
      </div>
    );
  } else if (!(shown && progress)) {
    body = (
      <ul aria-busy="true" aria-label="Loading prospects" className="rows">
        {[0, 1, 2, 3].map((index) => (
          <li className="row" key={index}>
            <span className="row-open">
              <span className="skeleton firm-mark" />
              <span className="skeleton h-3 w-32" />
            </span>
            <span className="skeleton h-6 w-20 rounded-full" />
          </li>
        ))}
      </ul>
    );
  } else if (prospects?.length === 0) {
    body = (
      <div className="empty">
        <Figure className="empty-figure" />
        <p className="row-strong">No outreach sent</p>
        <p className="meta">
          Firms appear here once you mark them sent or they visit their page.
        </p>
        <button className="btn press" onClick={onLeads} type="button">
          <Icon name="leads" size={16} />
          Review leads
        </button>
      </div>
    );
  } else if (shown.length === 0) {
    body = (
      <div className="empty">
        No prospects match.{" "}
        <button className="link" onClick={onClear} type="button">
          Clear filters
        </button>
      </div>
    );
  } else {
    body = (
      <ul aria-labelledby="pipeline-title" className="rows">
        {shown.map((prospect) => (
          <ProspectRow
            key={prospect._id}
            nextCall={nextCalls.get(prospect.firmSlug)}
            now={now}
            onOpen={onOpen}
            onTouch={onTouch}
            progress={progress.get(prospect.firmSlug)}
            prospect={prospect}
            token={token}
            touch={touchFor(prospect)}
          />
        ))}
      </ul>
    );
  }
  return (
    <div className="panel data-panel">
      <div aria-hidden="true" className="row labels">
        <span>Firm / Contact</span>
        <span>Stage</span>
        <span className="col-journey">Journey</span>
        <span>Next call / Last activity</span>
        <span className="text-right">Outreach</span>
      </div>
      {body}
    </div>
  );
}

function ProspectRow({
  nextCall,
  now,
  onOpen,
  onTouch,
  progress,
  prospect,
  token,
  touch,
}: {
  nextCall: BookingDoc | undefined;
  now: number;
  onOpen: OpenSheet;
  onTouch: (slug: string, touch: Touch) => void;
  progress: Progress | undefined;
  prospect: ProspectDoc;
  token: string;
  touch: Touch;
}) {
  const { firmName, firmSlug } = prospect;
  const handleOpen = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      onOpen({ kind: "firm", slug: firmSlug }, event.currentTarget),
    [firmSlug, onOpen]
  );
  const story = journey(progress, prospect.outreachStatus);
  const extra = extraContactsLabel(prospect);
  const contact = [prospect.owner || prospect.email || "No contact", extra]
    .filter(Boolean)
    .join(" · ");
  const describedBy = `when-${firmSlug}`;
  return (
    <li className="row">
      <button
        aria-describedby={describedBy}
        className="row-open"
        id={`firm-${firmSlug}`}
        onClick={handleOpen}
        type="button"
      >
        <FirmMark name={firmName} slug={firmSlug} />
        <span className="min-w-0">
          <span className="row-name">{firmName}</span>
          <span className="row-sub">{contact}</span>
        </span>
      </button>
      <StagePill className="row-stage" stage={stageOf(prospect, progress)} />
      <div className="col-journey row-cell">
        <span className="row-strong">{story.action}</span>
        <span className="row-sub">{story.context}</span>
      </div>
      <LastCell
        describedBy={describedBy}
        nextCall={nextCall}
        now={now}
        progress={progress}
        prospect={prospect}
      />
      <OutreachSplit
        onTouch={onTouch}
        prospect={prospect}
        token={token}
        touch={touch}
      />
    </li>
  );
}

function LastCell({
  describedBy,
  nextCall,
  now,
  progress,
  prospect,
}: {
  describedBy: string;
  nextCall: BookingDoc | undefined;
  now: number;
  progress: Progress | undefined;
  prospect: ProspectDoc;
}) {
  if (nextCall) {
    return (
      <div className="row-cell row-last">
        <span className="row-call row-strong">
          <Icon name="calendar" size={15} />
          {relativeDay(nextCall.startMs, now)}
        </span>
        <span className="row-sub text-booked">
          {timeLabel(nextCall.startMs)} {ZONE_SHORT}
        </span>
        <span className="sr-only" id={describedBy}>
          Next call {fullDateTime(nextCall.startMs)}
        </span>
      </div>
    );
  }
  const at = progress?.lastActivityAt;
  if (at === undefined) {
    return (
      <div className="row-cell row-last">
        <span className="row-strong text-muted">No activity</span>
        <span className="row-sub" id={describedBy}>
          {prospect.outreachStatus === "sent" ? "Sent, no visits yet" : "Draft"}
        </span>
      </div>
    );
  }
  const where = progress?.lastLocation ? placeLabel(progress.lastLocation) : "";
  return (
    <div className="row-cell row-last">
      <time className="row-strong" dateTime={new Date(at).toISOString()}>
        {relativeTime(at, now)}
      </time>
      <span className="row-sub">{where || "Location unknown"}</span>
      <span className="sr-only" id={describedBy}>
        Last activity {fullDateTime(at)}
      </span>
    </div>
  );
}
