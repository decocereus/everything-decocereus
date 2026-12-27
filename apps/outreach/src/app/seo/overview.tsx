import { useCallback } from "react";
import { Icon } from "@/components/ui/icons.tsx";
import type { Site } from "./model.ts";
import { Fortnight } from "./panels.tsx";
import type { Report, SearchData } from "./search.ts";
import {
  bySite,
  coverageLabel,
  indexMessage,
  priority,
  type Row,
  reportWindow,
  shortDate,
} from "./visibility.ts";

export function TrafficSummary({
  reports,
  days,
}: {
  reports: Report[];
  days: string[];
}) {
  const { count, reporting, impressions, clicks } = reportWindow(reports);
  const only = reports.find((r) => r.days.length)?.host;
  const last = days.at(-1) ?? days[0];
  if (!reports.some((r) => r.property)) {
    return (
      <p>Connect a verified Search Console property to see Google clicks.</p>
    );
  }
  if (count < 2 || !impressions) {
    return (
      <>
        <h3>
          {count < 2 ? "Too early to compare" : "No impressions reported"}
        </h3>
        <p>
          {count === 0
            ? `No results are available through ${shortDate(last)}. Missing days don’t count as zero traffic.`
            : `${reporting === 1 && reports.length > 1 ? `Only ${only} has data. ` : ""}Google reported ${count} of ${days.length} days through ${shortDate(last)}. More recent clicks may already appear in Search Console.`}
        </p>
      </>
    );
  }
  return (
    <>
      <h3>{clicks.toLocaleString("en-US")} Google clicks</h3>
      <p>
        Your pages appeared {impressions.toLocaleString("en-US")} times in
        search results. Google reported {count} of {days.length} days through{" "}
        {shortDate(last)}.
      </p>
    </>
  );
}
function Meter({ row }: { row: Row }) {
  const { coverage: c } = row;
  if (!c.total || c.total === c.unavailable) {
    return null;
  }
  return (
    <div className="meter">
      <div>
        <strong>{c.indexed}</strong> of {c.total}{" "}
        {c.total === 1 ? "page" : "pages"} indexed
      </div>
      <div aria-hidden="true" className="segments">
        {row.report.health?.inspections
          .slice()
          .sort(
            (a, b) =>
              Number(b.verdict === "PASS") - Number(a.verdict === "PASS")
          )
          .map((page) => (
            <i data-filled={page.verdict === "PASS"} key={page.path} />
          ))}
      </div>
      <div className="legend">
        <span>Indexed</span>
        {c.total > c.indexed && (
          <span>
            {c.total - c.indexed}{" "}
            {c.unavailable ? "unconfirmed" : "not indexed"}
          </span>
        )}
      </div>
    </div>
  );
}
type Navigate = (tab: string, host: string) => void;
function Lead({ rows, go }: { rows: Row[]; go: Navigate }) {
  const item = priority(rows);
  const target = item?.kind === "query" ? "queries" : "index";
  const host = item?.row.site.host ?? "all";
  const open = useCallback(() => go(target, host), [target, host, go]);
  if (!item) {
    return null;
  }
  const { row } = item;
  const q = item.kind === "query" ? item.query : null;
  const indexButton = row.coverage.review ? "Review pages" : "View indexing";
  const buttonLabel = q ? "See search terms" : indexButton;
  const { title, text } = q
    ? {
        text: `${q.impressions.toLocaleString("en-US")} impressions led to ${q.clicks.toLocaleString("en-US")} clicks. Check how well ${q.page ?? "the landing page"} answers this search before editing its title or introduction.`,
        title: q.low
          ? `Improve clicks for “${q.key}”`
          : `“${q.key}” ranks at ${q.position.toFixed(1)} on average`,
      }
    : indexMessage(row);
  return (
    <section className="focus-story">
      <div>
        <div className="context">
          <Icon name={q ? "search" : "pipeline"} size={17} />
          {row.site.name}
          <span> / </span>
          {q ? "Search opportunity" : "Indexing"}
        </div>
        <h2>{title}</h2>
        <p>{text}</p>
        <button className="btn btn-primary" onClick={open} type="button">
          {buttonLabel}
          <Icon name="next" size={14} />
        </button>
      </div>
      {q ? (
        <div className="meter">
          <strong>{q.ctr.toFixed(1)}%</strong> click-through rate
        </div>
      ) : (
        <Meter row={row} />
      )}
    </section>
  );
}
function SiteLine({ row, go }: { row: Row; go: Navigate }) {
  const { site, coverage: c } = row;
  const open = useCallback(() => go("index", site.host), [site.host, go]);
  const hasResult = c.total > c.unavailable;
  const normal = c.unavailable || !hasResult ? "off" : "ok";
  const status = c.broken || c.review ? "watch" : normal;
  return (
    <button className="site-line" onClick={open} type="button">
      <span className="site-name">
        {site.name}
        <small>{site.host}</small>
      </span>
      <span className="site-ratio">
        {hasResult ? `${c.indexed} / ${c.total}` : "—"}
      </span>
      <span className="site-status" data-state={status}>
        {coverageLabel(row)}
      </span>
      <Icon name="next" size={16} />
    </button>
  );
}
export function Overview({
  sites,
  reports,
  days,
  data,
  go,
}: {
  sites: Site[];
  reports: Report[];
  days: string[];
  data: SearchData;
  go: Navigate;
}) {
  const rows = bySite(sites, reports);
  const openTraffic = useCallback(
    () => go("traffic", sites.length === 1 ? sites[0].host : "all"),
    [sites, go]
  );
  return (
    <>
      <Lead go={go} rows={rows} />
      <div className="overview-grid">
        <section>
          <h2>Site visibility</h2>
          <div className="sheet-list">
            <div className="site-line line-head">
              <span>Site</span>
              <span>Indexed</span>
              <span>Status</span>
            </div>
            {rows.map((row) => (
              <SiteLine go={go} key={row.site.host} row={row} />
            ))}
          </div>
          <p className="caption">
            Counts cover the public pages we checked. Select a site to see the
            URLs.
          </p>
        </section>
        <aside>
          <section className="traffic-summary">
            <h2>Search traffic</h2>
            <TrafficSummary days={days} reports={reports} />
            <button className="text-action" onClick={openTraffic} type="button">
              View traffic <Icon name="next" size={14} />
            </button>
          </section>
          <Fortnight data={data} sites={sites} />
        </aside>
      </div>
    </>
  );
}
