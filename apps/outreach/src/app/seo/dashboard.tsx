"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Icon, Mark } from "@/components/ui/icons.tsx";
import { Select } from "@/components/ui/select.tsx";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs.tsx";
import { compare, period, queryRows } from "./insights.ts";
import {
  type Entry,
  groupRows,
  issues,
  linkPlan,
  type Site,
  summarize,
} from "./model.ts";
import { Overview, TrafficSummary } from "./overview.tsx";
import { Clusters, HealthPanel } from "./panels.tsx";
import { SearchConsole } from "./search-console.tsx";
import { readableTitle, shortDate } from "./visibility.ts";
import "./seo.css";

import type { SearchData as Data, Report } from "./search.ts";

const fmt = (n: number) => n.toLocaleString("en-US");
const date = shortDate;
const metrics = [
  ["clicks", "Clicks"],
  ["impressions", "Impressions"],
  ["ctr", "CTR"],
  ["position", "Avg. position"],
] as const;
function format(key: Metric, n: number) {
  if (key === "ctr") {
    return `${n.toFixed(2)}%`;
  }
  if (key === "position") {
    return n ? n.toFixed(1) : "—";
  }
  return fmt(n);
}
type Metric = (typeof metrics)[number][0];
const ranges = [7, 14, 28, 90].map((n) => ({
  label: `${n} days`,
  value: String(n),
}));

function delta(metric: Metric, value: number | undefined) {
  if (value === undefined) {
    return "No baseline";
  }
  const prefix = value > 0 ? "+" : "";
  if (metric === "ctr") {
    return `${prefix + value.toFixed(2)} pp`;
  }
  if (metric === "position") {
    return `${prefix + value.toFixed(1)} positions`;
  }
  return prefix + fmt(value);
}
function Trend({
  days,
  rows,
  prior,
  previous,
}: {
  days: string[];
  rows: Entry[];
  prior: string[];
  previous: Entry[];
}) {
  const change = compare(rows, previous);

  const [metric, setMetric] = useState<Metric>("clicks");
  const [focused, setFocused] = useState("");
  const changeMetric = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) =>
      setMetric(event.currentTarget.value as Metric),
    []
  );
  const focus = useCallback(
    (event: React.SyntheticEvent<HTMLButtonElement>) =>
      setFocused(event.currentTarget.value),
    []
  );
  const sums = summarize(rows);
  const series = days.map((day) => {
    const entries = rows.filter((r) => r.day === day);
    return { day, reported: entries.length > 0, ...summarize(entries) };
  });
  const high = Math.max(1, ...series.map((p) => p[metric]));
  const active = series.find((p) => p.day === focused) ?? series.at(-1);
  if (!rows.length) {
    return (
      <p className="empty">
        No rows reported for these dates. Check access under Products or review
        URL coverage under Indexing.
      </p>
    );
  }
  return (
    <section className="trend">
      <div className="metrics">
        {metrics.map(([key, label]) => (
          <button
            aria-pressed={metric === key}
            key={key}
            onClick={changeMetric}
            type="button"
            value={key}
          >
            {label}
            <strong>{format(key, sums[key])}</strong>
            {!!change && <small>{delta(key, change[key])}</small>}
          </button>
        ))}
      </div>
      <div className="plot">
        <p className="comparison">
          {date(days[0])} – {date(days.at(-1) ?? days[0])} vs {date(prior[0])} –{" "}
          {date(prior.at(-1) ?? prior[0])} ·{" "}
          {new Set(rows.map((r) => r.day)).size}/{days.length} days reported
          now, {new Set(previous.map((r) => r.day)).size}/{prior.length} before.
          Lower position is better.
        </p>
        <div className="spread">
          <span>Google Search · Pacific time</span>
          <b>
            {!!active && date(active.day)}  {" "}
            {active?.reported ? format(metric, active[metric]) : "No data"}
          </b>
        </div>
        <div className="bars">
          {series.map((p) => (
            <button
              aria-label={`${date(p.day)} · ${p.reported ? format(metric, p[metric]) : "No data"} ${metric}`}
              key={p.day}
              onClick={focus}
              onFocus={focus}
              onMouseEnter={focus}
              type="button"
              value={p.day}
            >
              <span
                data-current={active?.day === p.day}
                data-missing={!p.reported}
                style={{ height: `${(100 * p[metric]) / high}%` }}
              />
            </button>
          ))}
        </div>
        <div className="spread">
          <span>{date(days[0])}</span>
          <span>{date(days.at(-1) ?? days[0])}</span>
        </div>
      </div>
    </section>
  );
}
function Numbers({ values }: { values?: ReturnType<typeof summarize> }) {
  return (
    <>
      {metrics.map(([key, label]) => (
        <td data-label={label} key={key}>
          {values && (key !== "ctr" || values.impressions > 0)
            ? format(key, values[key])
            : "—"}
        </td>
      ))}
    </>
  );
}
function Headings() {
  return (
    <>
      {metrics.map(([key, label]) => (
        <th key={key}>{label}</th>
      ))}
    </>
  );
}
interface Selection {
  reports: Report[];
  sites: Site[];
}
function SiteTraffic({ sites, reports }: Selection) {
  return (
    <div className="seo-table responsive">
      <table>
        <thead>
          <tr>
            <th>Site</th>
            <Headings />
          </tr>
        </thead>
        <tbody>
          {sites.map((site) => {
            const report = reports.find((r) => r.host === site.host);
            const rows = report?.days ?? [];
            return (
              <tr key={site.host}>
                <td>
                  {site.name}
                  <small>
                    {rows.length
                      ? `${rows.length} ${rows.length === 1 ? "day" : "days"} reported`
                      : report?.status}
                  </small>
                </td>
                <Numbers values={rows.length ? summarize(rows) : undefined} />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function Pages({ sites, reports }: Selection) {
  const [filter, setFilter] = useState("");
  const search = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFilter(e.target.value),
    []
  );
  const pages = sites
    .flatMap((s) => {
      const values = groupRows(
        reports.find((r) => r.host === s.host)?.pages ?? []
      );
      const paths = new Set([
        ...s.pages.map((p) => p.path),
        ...values.map((r) => r.key),
      ]);
      return Array.from(paths, (path) => ({
        p: s.pages.find((p) => p.path === path),
        path,
        s,
        totals: values.find((r) => r.key === path),
      }));
    })
    .filter(({ s, p, path }) =>
      [s.name, p?.title, path]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase())
    )
    .sort(
      (a, b) => (b.totals?.impressions ?? 0) - (a.totals?.impressions ?? 0)
    );
  return (
    <>
      <input
        aria-label="Filter pages"
        className="page-filter"
        onChange={search}
        placeholder="Find a title or path"
        type="search"
        value={filter}
      />
      <div className="seo-table responsive">
        <table>
          <thead>
            <tr>
              <th>Landing page</th>
              <Headings />
              <th>Tier</th>
              <th>Links in</th>
              <th>HTML audit</th>
            </tr>
          </thead>
          <tbody>
            {pages.map(({ s, p, path, totals }) => (
              <tr key={s.host + path}>
                <td>
                  <a
                    href={`https://${s.host}${path}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {s.name} · {path}
                  </a>
                  <small>{p?.title}</small>
                </td>
                <Numbers values={totals} />
                <td data-label="Tier">{p?.tier || "—"}</td>
                <td data-label="Links in">
                  {s.pages.filter((other) => other.links[path]).length}
                </td>
                <td data-label="HTML audit">
                  {p ? issues(s, p).join(" · ") || "Clear" : "Outside crawl"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages.length === 0 && <p className="empty">No matching pages.</p>}
      </div>
    </>
  );
}
function Queries({ reports }: { reports: Report[] }) {
  const [filter, setFilter] = useState("all");
  const all = queryRows(reports);
  const rows = all.filter(
    (r) => filter === "all" || (filter === "low" ? r.low : r.near)
  );
  if (!all.length) {
    return (
      <div className="sparse">
        <h3>No search terms reported</h3>
        <p>
          Once Google reports searches, you’ll see which pages people clicked
          and which titles might need work. You can already check your landing
          pages above.
        </p>
      </div>
    );
  }
  return (
    <>
      <div className="spread query-filter">
        <Select
          ariaLabel="Query filter"
          onValueChange={setFilter}
          options={[
            { label: "All queries", value: "all" },
            { label: "Low CTR", value: "low" },
            { label: "Position 5–20", value: "near" },
          ]}
          value={filter}
        />
        <p>
          Low CTR flags at least 100 impressions and under 2% CTR. The most
          visible landing page is shown for each query.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="empty">
          {all.length
            ? "No matching queries."
            : "No queries reported for this selection."}
        </p>
      ) : (
        <div className="seo-table responsive">
          <table>
            <thead>
              <tr>
                <th>Top queries · by impressions</th>
                <Headings />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 250).map((row) => (
                <tr key={`${row.host}:${row.key}`}>
                  <td>
                    {row.key}
                    <small>
                      {row.page ? (
                        <a href={`https://${row.host}${row.page}`}>
                          {row.host}
                          {row.page}
                        </a>
                      ) : (
                        row.host
                      )}
                    </small>
                    {!!row.low && <span className="signal">Low CTR</span>}{" "}
                    {!!row.near && (
                      <span className="signal">Position 5–20</span>
                    )}
                  </td>
                  <Numbers values={row} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function Traffic({
  sites,
  reports,
  days,
  previous,
  prior,
  host,
  range,
  setRange,
  view,
  setView,
}: Selection & {
  days: string[];
  previous: Entry[];
  prior: string[];
  host: string;
  range: string;
  setRange: (v: string) => void;
  view: string;
  setView: (v: string) => void;
}) {
  const rows = reports.flatMap((r) => r.days);
  const enough =
    rows.some((r) => r.impressions > 0) &&
    new Set(rows.map((r) => r.day)).size > 1;
  return (
    <section className="traffic">
      <div className="spread scope-line">
        <h2>How often do people find you?</h2>
        <Select
          ariaLabel="Period"
          onValueChange={setRange}
          options={ranges}
          value={range}
        />
      </div>
      {enough ? (
        <Trend days={days} previous={previous} prior={prior} rows={rows} />
      ) : (
        <div className="sparse">
          <TrafficSummary days={days} reports={reports} />
          {rows.length > 0 && (
            <p>
              {summarize(rows).clicks} clicks from {summarize(rows).impressions}{" "}
              impressions on the days Google reported.
            </p>
          )}
        </div>
      )}
      <details className="explain">
        <summary>How to read these numbers</summary>
        <p>
          Impressions count appearances in Google. Clicks count visits from
          those results. CTR is the percentage of impressions that led to
          clicks. A position closer to 1 means your result appeared higher.
        </p>
        <p>
          Changes compare the preceding period of equal length. Missing days can
          skew the comparison. CTR changes use percentage points.
        </p>
      </details>
      <div className="spread scope-line">
        <h3>Explore the data</h3>
        <Select
          ariaLabel="Traffic report"
          onValueChange={setView}
          options={[
            { label: "Search terms", value: "queries" },
            { label: "Landing pages", value: "pages" },
            { label: "By site", value: "sites" },
            { label: "Import CSV", value: "csv" },
          ]}
          value={view}
        />
      </div>
      {view === "queries" && <Queries reports={reports} />}
      {view === "sites" && <SiteTraffic reports={reports} sites={sites} />}
      {view === "pages" && <Pages reports={reports} sites={sites} />}
      {view === "csv" && <SearchConsole host={host} />}
    </section>
  );
}

function Links({ sites }: { sites: Site[] }) {
  const plans = sites.map((s) => ({ s, ...linkPlan(s) }));
  const suggested = plans.flatMap(({ s, suggested: links }) =>
    links.map((l) => ({ ...l, s }))
  );
  const review = plans.flatMap(({ s, downward }) =>
    downward.map((l) => ({ ...l, s }))
  );
  return (
    <div className="link-plan">
      <h2>Where could a reader go next?</h2>
      <p className="intro">
        These pages cover the same task. Add a link only when it helps someone
        take the next step.
      </p>
      <h3>{suggested.length} suggested links</h3>
      {!!suggested.length && (
        <div className="sheet-list">
          {suggested.map(({ from, to, score, anchor, topic, s }) => (
            <article className="link-row" key={s.host + from.path}>
              <small>
                {s.name} · {topic}
              </small>
              <p>
                On{" "}
                <a
                  href={`https://${s.host}${from.path}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  {readableTitle(from.title) || from.path}
                </a>
                , link to{" "}
                <a
                  href={`https://${s.host}${to.path}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  {anchor}
                </a>
                .
              </p>
              <small>
                Tier {from.tier} → {to.tier} · Similarity {score}/100
              </small>
            </article>
          ))}
        </div>
      )}
      <details>
        <summary>How suggestions work</summary>
        <p>
          Tier 1 is a primary destination, tier 2 a resource, tier 3 a
          supporting page. Links go across or up. Similarity measures how
          closely the descriptions match within a topic, using cosine similarity
          × 100.
        </p>
      </details>
      <Clusters sites={sites} />
      <details>
        <summary>{review.length} downward links in content to review</summary>
        <p>
          Navigation, headers, footers and directory tiles are excluded. Check
          whether readers need each link before editing.
        </p>
        {review.map(({ from, to, area, anchor, s }) => (
          <div className="down" key={`${s.host + from.path}>${to.path}`}>
            <a href={`https://${s.host}${from.path}`}>
              {s.name} · {from.path}
            </a>{" "}
            → {to.path}{" "}
            <small>
              {area} · {anchor || "No text"} · Tier {from.tier} → {to.tier}
            </small>
          </div>
        ))}
      </details>
    </div>
  );
}

export function Dashboard({
  sites,
  data,
  checked,
}: {
  sites: Site[];
  data: Data;
  checked: string;
}) {
  const [host, setHost] = useState("all");
  const [range, setRange] = useState("28");
  const [tab, setTab] = useState("overview");
  const [view, setView] = useState("queries");
  const selected = sites.filter((s) => host === "all" || s.host === host);
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), 3_600_000);
    return () => clearInterval(id);
  }, [router]);
  const days = data.dates.slice(-Number(range));
  const prior = data.dates.slice(-2 * Number(range), -Number(range));
  const sources = data.reports.filter((r) => host === "all" || r.host === host);
  const reports = period(sources, days);
  const previous = period(sources, prior).flatMap((r) => r.days);

  const options = [
    { label: "All products", value: "all" },
    ...sites.map((s) => ({ label: s.name, value: s.host })),
  ];
  const open = useCallback((destination: string, value: string) => {
    setHost(value);
    if (destination === "queries" || destination === "traffic") {
      setView("queries");
    }
    setTab(destination === "queries" ? "traffic" : destination);
    window.scrollTo({ top: 0 });
  }, []);
  return (
    <div className="seo">
      <header className="header">
        <div className="wrap spread">
          <Link className="brand" href="/">
            <Mark />
            Outreach <span>/</span> SEO
          </Link>
          <a
            className="search-source"
            href="https://search.google.com/search-console"
            rel="noreferrer"
            target="_blank"
          >
            Search Console <Icon name="external" />
          </a>
        </div>
      </header>
      <main className="wrap main">
        <div className="spread controls">
          <div>
            <h1>Google Search</h1>
            <p>
              {data.at
                ? `Checked ${date(data.at)} at ${data.at.slice(11, 16)} UTC`
                : "Search Console unavailable"}
            </p>
          </div>
          <Select
            ariaLabel="Product"
            onValueChange={setHost}
            options={options}
            value={host}
          />
        </div>
        <Tabs onValueChange={setTab} value={tab}>
          <TabsList aria-label="SEO reports" className="reports">
            <Tab value="overview">
              <Icon name="pipeline" />
              Overview
            </Tab>
            <Tab value="traffic">
              <Icon name="activity" />
              Traffic
            </Tab>
            <Tab value="index">
              <Icon name="search" />
              Indexing
            </Tab>
            <Tab value="links">
              <Icon name="link" />
              Links
            </Tab>
          </TabsList>
          <TabsPanel value="overview">
            <Overview
              data={data}
              days={days}
              go={open}
              reports={reports}
              sites={selected}
            />
          </TabsPanel>
          <TabsPanel value="traffic">
            <Traffic
              days={days}
              host={host}
              previous={previous}
              prior={prior}
              range={range}
              reports={reports}
              setRange={setRange}
              setView={setView}
              sites={selected}
              view={view}
            />
          </TabsPanel>
          <TabsPanel value="index">
            <HealthPanel key={host} reports={reports} sites={selected} />
          </TabsPanel>
          <TabsPanel value="links">
            <Links sites={selected} />
          </TabsPanel>
        </Tabs>
        <footer>
          <details>
            <summary>Data sources and timing</summary>
            <p>
              Search Console · Final web results through{" "}
              {date(days.at(-1) ?? days[0])} in Pacific time. Google omits some
              queries. A dash means no reported data. Agents covers only its
              homepage.
            </p>
            <p>
              Website crawl · {date(checked)} ·{" "}
              {selected.reduce((n, s) => n + s.pages.length, 0)} public pages.
              We checked sitemaps and internal links for Blood Code and T3
              Extensions, and homepages elsewhere. Google’s URL Inspection API
              supplies indexing status.
            </p>
          </details>
        </footer>
      </main>
    </div>
  );
}
