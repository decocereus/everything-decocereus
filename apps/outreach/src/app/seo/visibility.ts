import type { Inspection } from "./health.ts";
import { queryRows } from "./insights.ts";
import { type Site, summarize } from "./model.ts";
import type { Report } from "./search.ts";

export function outcome(p: Inspection) {
  if (p.verdict === "PASS") {
    return "indexed";
  }
  if (p.verdict === "FAIL") {
    return "blocked";
  }
  if (p.verdict === "NEUTRAL") {
    return p.status === "URL is unknown to Google" ? "unseen" : "excluded";
  }
  return "unavailable";
}
export function visibility(report: Report) {
  const checks = report.health?.inspections ?? [];
  const total = checks.length;
  const counts = {
    blocked: 0,
    excluded: 0,
    indexed: 0,
    unavailable: 0,
    unseen: 0,
  };
  for (const check of checks) {
    counts[outcome(check)] += 1;
  }
  const waiting = counts.unseen + counts.excluded;
  const maps = report.health?.maps ?? [];
  const broken = maps.some((map) => map.errors > 0);
  const accepted = maps.some(
    (map) => !(map.pending || map.errors) && !!map.downloaded
  );
  const review = waiting + counts.blocked;
  return { ...counts, accepted, broken, review, total };
}
export function bySite(sites: Site[], reports: Report[]) {
  return sites
    .flatMap((site) => {
      const report = reports.find((r) => r.host === site.host);
      if (!report) {
        return [];
      }
      return [{ coverage: visibility(report), report, site }];
    })
    .sort(
      (a, b) =>
        b.coverage.review - a.coverage.review ||
        b.coverage.total - a.coverage.total
    );
}
export type Row = ReturnType<typeof bySite>[number];

export function coverageLabel({ report, coverage: c }: Row) {
  if (!c.total) {
    return report.property ? "No inspection data" : report.status;
  }
  if (c.broken) {
    return "Sitemap error";
  }
  if (c.blocked) {
    return "Check indexing";
  }
  if (c.excluded) {
    return "Check exclusions";
  }
  if (c.unseen) {
    return c.accepted ? "Awaiting discovery" : "Not discovered";
  }
  if (c.unavailable) {
    return "Check unavailable";
  }
  return c.total === 1 ? "Homepage indexed" : "All pages indexed";
}
export function reportWindow(reports: Report[]) {
  const rows = reports.flatMap((r) => r.days);
  const count = new Set(rows.map((row) => row.day)).size;
  return {
    ...summarize(rows),
    count,
    reporting: reports.filter((r) => r.days.length).length,
  };
}
export function priority(rows: Row[]) {
  const urgent = rows.find((r) => r.coverage.broken || r.coverage.blocked > 0);
  if (urgent) {
    return { kind: "index" as const, row: urgent };
  }
  const query = queryRows(rows.map((r) => r.report)).find(
    (q) => q.low || (q.near && q.impressions >= 20)
  );
  const match = rows.find((r) => r.site.host === query?.host);
  if (match && query) {
    return { kind: "query" as const, query, row: match };
  }
  const todo =
    rows.find((r) => r.coverage.review > 0) ??
    rows.find((r) => r.coverage.total > r.coverage.unavailable) ??
    rows[0];
  return todo ? { kind: "index" as const, row: todo } : null;
}
export function indexMessage({ coverage: c, site, report }: Row) {
  if (!report.property) {
    return {
      text:
        report.status === "No verified property"
          ? "The connected account has no verified property for this site. Verify ownership or grant the account access in Search Console."
          : report.status,
      title: "Search data is unavailable",
    };
  }
  if (c.broken) {
    return {
      text: "Open the sitemap report and fix the reported errors before submitting it again.",
      title: "Google found a sitemap error",
    };
  }
  if (!c.total || c.unavailable === c.total) {
    return {
      text: "Page inspections are unavailable. Check again after the next sync.",
      title: "Google couldn’t confirm indexing",
    };
  }
  if (c.blocked || c.excluded) {
    return {
      text: "Review the affected pages. Fix a block or a conflicting canonical only if the page should appear in search.",
      title: `${c.review} ${c.review === 1 ? "page is" : "pages are"} outside Google’s index`,
    };
  }
  if (c.unseen) {
    return discovery(c, site, report);
  }
  if (c.unavailable) {
    return {
      text: "Google has indexed the other pages we checked. Retry the remaining inspections after the next sync.",
      title: "Some inspections are unavailable",
    };
  }
  return {
    text: "Next, look at the searches that bring people here. A page can be indexed before it starts getting clicks.",
    title:
      c.total === 1
        ? "Google indexed the homepage"
        : `Google indexed all ${c.indexed} pages we checked`,
  };
}

function discovery(c: Row["coverage"], site: Site, report: Report) {
  const row = { coverage: c, report, site };
  const missingLinks =
    report.health?.inspections.filter(
      (check) =>
        outcome(check) === "unseen" &&
        !inspectionAdvice(row, check.path)?.source
    ).length ?? 0;
  const title = `Google hasn’t found ${c.unseen} ${c.unseen === 1 ? "page" : "pages"} yet`;
  if (c.accepted) {
    return {
      text: missingLinks
        ? `Google processed the sitemap. We couldn’t find a link from an indexed page to ${missingLinks} of these pages. Review those first.`
        : "Google processed the sitemap. Each of these pages already has a link from an indexed page. Give Google time to crawl them before making changes.",
      title,
    };
  }
  if (report.health?.maps.some((m) => m.pending)) {
    return {
      text: "Google is processing the sitemap. Check back after it finishes.",
      title,
    };
  }
  return {
    text: site.sitemapSize
      ? "Check the sitemap in Search Console and make sure important pages are linked from the site."
      : "Check whether this page should appear in search before requesting indexing.",
    title,
  };
}

export function readableTitle(title: string) {
  return title.split(" | ")[0].split(" (@")[0].split(" for T3 Code by ")[0];
}
export function inspectionAdvice(row: Row, path: string) {
  const check = row.report.health?.inspections.find((p) => p.path === path);
  if (!check || outcome(check) !== "unseen") {
    return null;
  }
  const indexed = new Set(
    row.report.health?.inspections
      .filter((p) => p.verdict === "PASS")
      .map((p) => p.path)
  );
  const source = row.site.pages.find(
    (p) => indexed.has(p.path) && p.links[path]
  );
  return { source };
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
