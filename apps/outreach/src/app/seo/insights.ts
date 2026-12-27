import type { Inspection } from "./health.ts";
import {
  type Entry,
  groupRows,
  linkPlan,
  type Site,
  summarize,
} from "./model.ts";
import type { Report, SearchData } from "./search.ts";

export function period(reports: Report[], dates: string[]) {
  const [first] = dates;
  const last = dates.at(-1) ?? "";
  const within = (row: Entry) => row.day >= first && row.day <= last;
  return reports.map((r) => ({
    ...r,
    days: r.days.filter(within),
    pages: r.pages.filter(within),
    queries: r.queries.filter(within),
  }));
}

export function compare(current: Entry[], previous: Entry[]) {
  if (!(current.length && previous.length)) {
    return;
  }
  const a = summarize(current);
  const b = summarize(previous);
  const rateData = a.impressions > 0 && b.impressions > 0;
  return {
    clicks: a.clicks - b.clicks,
    ctr: rateData ? a.ctr - b.ctr : undefined,
    impressions: a.impressions - b.impressions,
    position: rateData ? a.position - b.position : undefined,
  };
}

export function queryRows(reports: Report[]) {
  return reports
    .flatMap((r) => {
      const byQuery = new Map<string, Entry[]>();
      for (const row of r.queries) {
        const group = byQuery.get(row.key) ?? [];
        group.push(row);
        byQuery.set(row.key, group);
      }
      return groupRows(r.queries).map((q) => {
        const pages = groupRows(
          (byQuery.get(q.key) ?? []).map((v) => ({ ...v, key: v.page ?? "" }))
        );
        return {
          ...q,
          host: r.host,
          low: q.impressions >= 100 && q.ctr < 2,
          near: q.position >= 5 && q.position <= 20,
          page: pages[0]?.key,
        };
      });
    })
    .sort((a, b) => b.impressions - a.impressions);
}

export function clusters(site: Site) {
  const topics = new Set(site.pages.flatMap((p) => p.topics));
  return [...topics]
    .map((topic) => {
      const pages = site.pages.filter((p) => p.topics.includes(topic));
      const scores = pages.flatMap((page, i) =>
        pages.slice(i + 1).map((other) => page.similarity[other.path] ?? 0)
      );
      const mean = scores.length
        ? Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length)
        : 0;
      return { mean, pages, topic };
    })
    .filter((c) => c.pages.length > 1);
}

interface Recommendation {
  action: string;
  evidence: string;
  host: string;
  path: string;
  priority: number;
  sitemaps?: string;
}
function countLabel(count: number, label: string) {
  return `${count} ${label}${count === 1 ? "" : "s"}`;
}
function missingSubmission(
  site: Site,
  report: Report
): Recommendation | undefined {
  const { health, property } = report;
  if (
    !(health && property) ||
    health.error ||
    health.maps.length ||
    !site.sitemapSize
  ) {
    return;
  }
  if (
    health.inspections.length &&
    health.inspections.every((p) => p.verdict === "PASS")
  ) {
    return;
  }
  const unknown = health.inspections.filter(
    (p) => p.status === "URL is unknown to Google"
  ).length;
  const path =
    site.host === "t3extensions.com" ? "/sitemap-index.xml" : "/sitemap.xml";
  const evidence = unknown
    ? `Google doesn’t recognize ${unknown} of ${site.sitemapSize} URLs in the crawl. Check the sitemap and submit it if missing.`
    : `The crawl found ${countLabel(site.sitemapSize, "URL")}. Search Console lists no submitted sitemap for this host.`;
  return {
    action: "Check sitemap submission",
    evidence,
    host: site.host,
    path,
    priority: unknown > 1 ? 98 : 65,
    sitemaps: `https://search.google.com/search-console/sitemaps?resource_id=${encodeURIComponent(property)}`,
  };
}

function diagnostics(site: Site, report: Report): Recommendation[] {
  const { host } = site;
  const items: Recommendation[] = [];
  const { health } = report;
  if (!health) {
    return items;
  }
  for (const map of health.maps) {
    if (map.errors || map.warnings) {
      items.push({
        action: "Review the sitemap in Search Console",
        evidence: `Google reported ${countLabel(map.errors, "error")} and ${countLabel(map.warnings, "warning")}.`,
        host,
        path: new URL(map.url).pathname,
        priority: map.errors ? 100 : 75,
      });
    }
  }
  const submission = missingSubmission(site, report);
  if (submission) {
    items.push(submission);
  }
  const coverage = coverageAction(host, health.inspections, !!submission);
  if (coverage) {
    items.push(coverage);
  }
  return items;
}
function coverageAction(
  host: string,
  inspections: Inspection[],
  hasSubmissionAction: boolean
): Recommendation | undefined {
  const excluded = inspections.filter(
    (p) => p.verdict === "FAIL" || p.verdict === "NEUTRAL"
  );
  if (!excluded.length) {
    return;
  }
  const first =
    excluded.find((p) => p.verdict === "FAIL") ??
    excluded.find((p) => p.status !== "URL is unknown to Google") ??
    excluded.find((p) => p.path === "/") ??
    excluded[0];
  if (first.status !== "URL is unknown to Google") {
    return {
      action: "Check why Google excluded this page",
      evidence: `${first.path} · ${first.status}. If the page should be public, check the indexing rules and the URL Google selected.`,
      host,
      path: first.path,
      priority: first.path === "/" ? 95 : 76,
    };
  }
  if (hasSubmissionAction) {
    return;
  }
  const homepage = first.path === "/";
  return {
    action: homepage
      ? "Should this homepage appear in search?"
      : `Track discovery of ${countLabel(excluded.length, "page")}`,
    evidence: homepage
      ? "If this site is for internal use, leave it alone. If it should be public, link to it from a relevant indexed page."
      : "Check Indexing next week. If these pages are still missing, inspect a priority URL in Search Console.",
    host,
    path: first.path,
    priority: homepage ? 30 : 60,
  };
}

// The first complete edition ends on 24 Dec 2026. Dates use the same Pacific calendar as Search Console.
export function fortnight(dates: string[]) {
  const last = dates.at(-1);
  if (!last) {
    return [];
  }
  const days = (Date.parse(last) - Date.UTC(2026, 11, 24)) / 86_400_000;
  const end = dates.length - (((days % 14) + 14) % 14);
  return dates.slice(end - 14, end);
}

export function review(data: SearchData, sites: Site[]) {
  const dates = fortnight(data.dates);
  const reports = period(
    data.reports.filter((r) => sites.some((s) => s.host === r.host)),
    dates
  );
  const candidates = sites.flatMap((site) => {
    const report = reports.find((r) => r.host === site.host);
    if (!report?.property) {
      return [];
    }
    const items = diagnostics(site, report);
    const [link] = linkPlan(site).suggested;
    if (link) {
      items.push({
        action: `Review a link to ${link.anchor}`,
        evidence: `${link.topic} · ${link.from.path} → ${link.to.path}. Check whether the destination solves the reader’s next question.`,
        host: site.host,
        path: link.from.path,
        priority: 35,
      });
    }
    return items;
  });
  for (const q of queryRows(reports)) {
    if (!(q.page && (q.low || q.near))) {
      continue;
    }
    candidates.push({
      action: q.low
        ? `Review the search snippet for “${q.key}”`
        : `Answer “${q.key}” on the landing page`,
      evidence: `${q.impressions} impressions · ${q.ctr.toFixed(1)}% CTR · average position ${q.position.toFixed(1)}. ${q.page} had the most impressions.`,
      host: q.host,
      path: q.page,
      priority: q.low ? 90 : 70,
    });
  }
  const unique = new Map<string, Recommendation>();
  for (const item of candidates.sort((a, b) => b.priority - a.priority)) {
    const key = item.host + item.path;
    if (!unique.has(key)) {
      unique.set(key, item);
    }
    if (unique.size === 3) {
      break;
    }
  }
  return { dates, items: [...unique.values()] };
}
