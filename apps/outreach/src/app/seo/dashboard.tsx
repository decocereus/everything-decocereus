"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Mark } from "@/components/ui/icons.tsx";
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
import { Clusters, Fortnight, HealthPanel } from "./panels.tsx";
import { SearchConsole } from "./search-console.tsx";
import "./seo.css";

import type { SearchData as Data, Report } from "./search.ts";

const fmt = (n: number) => n.toLocaleString("en-US");
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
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
            <small>{delta(key, change?.[key])}</small>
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
      {metrics.map(([key]) => (
        <td key={key}>{values ? format(key, values[key]) : "—"}</td>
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
function Products({
  sites,
  reports,
  choose,
}: Selection & { choose: (s: string) => void }) {
  const selectSite = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => choose(e.currentTarget.value),
    [choose]
  );
  return (
    <div className="seo-table products">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <Headings />
            <th>Sitemap URLs</th>
            <th>Property</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s) => {
            const report = reports.find((r) => r.host === s.host);
            return (
              <tr key={s.host}>
                <td>
                  <button
                    className="product"
                    onClick={selectSite}
                    type="button"
                    value={s.host}
                  >
                    {s.name} ↗
                  </button>
                  <small>{s.host}</small>
                  <small className="mobile-status">{report?.status}</small>
                </td>
                <Numbers
                  values={
                    report?.days.length ? summarize(report.days) : undefined
                  }
                />
                <td>{s.sitemapSize}</td>
                <td>
                  {report?.status}
                  <small>{report?.property}</small>
                </td>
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
      <div className="seo-table">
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
                <td>{p?.tier || "—"}</td>
                <td>{s.pages.filter((other) => other.links[path]).length}</td>
                <td>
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
        <div className="seo-table">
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
      <Clusters sites={sites} />
      <h2>{suggested.length} suggested links</h2>
      <p>
        Tier 1 is a primary destination, tier 2 a resource, tier 3 a supporting
        page. Suggestions stay on the same site and point across or up. Scores
        show cosine similarity × 100 between English page descriptions within a
        shared topic. Review the fit before adding a link.
      </p>
      {suggested.length > 0 && (
        <div className="seo-table">
          <table>
            <thead>
              <tr>
                <th>Source → target</th>
                <th>Suggested anchor</th>
                <th>Tiers</th>
                <th>Similarity</th>
              </tr>
            </thead>
            <tbody>
              {suggested.map(({ from, to, score, anchor, topic, s }) => (
                <tr key={s.host + from.path}>
                  <td>
                    <small>{s.name}</small>
                    <a href={`https://${s.host}${from.path}`}>{from.path}</a> →{" "}
                    <a href={`https://${s.host}${to.path}`}>{to.path}</a>
                  </td>
                  <td>
                    {anchor}
                    <small>{topic}</small>
                  </td>
                  <td>
                    {from.tier} → {to.tier}
                  </td>
                  <td>{score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
  const [tab, setTab] = useState("products");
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
  const rows = reports.flatMap((r) => r.days);
  const options = [
    { label: "All products", value: "all" },
    ...sites.map((s) => ({ label: s.name, value: s.host })),
  ];
  const open = useCallback((value: string) => {
    setHost(value);
    setTab("pages");
  }, []);
  return (
    <div className="seo">
      <header className="header">
        <div className="wrap spread">
          <Link className="brand" href="/">
            <Mark /> Outreach
          </Link>
          <Link href="/">← Back to outreach</Link>
        </div>
      </header>
      <main className="wrap main">
        <div className="spread controls">
          <div>
            <h1>Search performance</h1>
            <p>
              <a
                href="https://search.google.com/search-console"
                rel="noreferrer"
                target="_blank"
              >
                Google Search Console ↗
              </a>{" "}
              {data.at
                ? "· Checked"
                : `· ${reports[0]?.status ?? "Sync unavailable"}`}
              {data.at.length > 0 &&
                ` · ${date(data.at)} ${data.at.slice(11, 16)} UTC`}
            </p>
          </div>
          <div className="filters">
            <Select
              ariaLabel="Product"
              onValueChange={setHost}
              options={options}
              value={host}
            />
            <Select
              ariaLabel="Period"
              onValueChange={setRange}
              options={ranges}
              value={range}
            />
          </div>
        </div>
        {data.at.length > 0 ? (
          <Trend days={days} previous={previous} prior={prior} rows={rows} />
        ) : (
          <section className="connect-note">
            <h2>Search data is unavailable</h2>
            <p>
              {reports[0]?.status === "Google approval needed"
                ? "Connect a Google account with read-only access to your properties."
                : "Check the Google account and API access shown under Products."}{" "}
              You can still review the crawl, link plan and CSV exports.
            </p>
          </section>
        )}
        <Tabs onValueChange={setTab} value={tab}>
          <TabsList aria-label="SEO reports" className="reports">
            {[
              ["products", "Products"],
              ["pages", "Pages"],
              ["queries", "Queries"],
              ["health", "Indexing"],
              ["links", "Link plan"],
              ["review", "Fortnightly"],
              ["google", "CSV"],
            ].map(([key, label]) => (
              <Tab key={key} value={key}>
                {label}
              </Tab>
            ))}
          </TabsList>
          <TabsPanel value="products">
            <Products choose={open} reports={reports} sites={selected} />
          </TabsPanel>
          <TabsPanel value="pages">
            <Pages reports={reports} sites={selected} />
          </TabsPanel>
          <TabsPanel value="health">
            <HealthPanel reports={reports} sites={selected} />
          </TabsPanel>
          <TabsPanel value="review">
            <Fortnight data={data} sites={selected} />
          </TabsPanel>
          <TabsPanel value="links">
            <Links sites={selected} />
          </TabsPanel>
          <TabsPanel value="queries">
            <Queries reports={reports} />
          </TabsPanel>
          <TabsPanel value="google">
            <SearchConsole host={host} />
          </TabsPanel>
        </Tabs>
        <footer>
          <p>
            Final web results through {date(days.at(-1) ?? days[0])} · Pacific
            time. Totals use page-level aggregation. Google omits some queries.
            A dash means no reported data. Agents covers only its homepage.
          </p>
          <p>
            HTML checked {date(checked)} ·{" "}
            {selected.reduce((n, s) => n + s.pages.length, 0)} pages. Public
            sitemaps and internal links on Blood Code and T3 Extensions,
            homepage checks elsewhere. This crawl cannot confirm indexing.
          </p>
        </footer>
      </main>
    </div>
  );
}
