import assert from "node:assert/strict";
import test from "node:test";

import audit from "../src/app/seo/audit.json" with { type: "json" };
import { importSearch } from "../src/app/seo/csv.ts";
import { linkPlan, summarize } from "../src/app/seo/model.ts";
import { propertyFor, reportingDays, sync } from "../src/app/seo/search.ts";

test("suggestions never point down, to existing links, or outside a topic", () => {
  for (const site of audit.sites) {
    const { suggested, downward } = linkPlan(site);
    for (const { from, to, topic } of suggested) {
      assert.ok(to.tier > 0 && to.tier <= from.tier);
      assert.ok(from.topics.includes(topic) && to.topics.includes(topic));
      assert.ok(!from.links[to.path]);
    }
    for (const { from, to } of downward) {
      assert.ok(from.tier < to.tier && from.links[to.path]);
    }
  }
});
test("a closer downward match cannot displace a valid link up", () => {
  const page = (path, tier) => ({
    links: {},
    path,
    similarity: {},
    tier,
    title: path,
    topics: ["test"],
  });
  const source = { ...page("/guide", 2), similarity: { "/": 62, "/deep": 99 } };
  const { suggested } = linkPlan({
    pages: [source, page("/", 1), page("/deep", 3)],
  });
  assert.deepEqual(
    suggested.map((item) => item.to.path),
    ["/"]
  );
});
test("CSV handles quoted keywords and rejects cross-property pages", () => {
  const csv =
    'Top queries,Clicks,Impressions,CTR,Position\r\n"one, two",3,10,30%,2.5';
  assert.equal(importSearch(csv, "site.test").rows[0].label, "one, two");
  assert.throws(() =>
    importSearch(
      csv
        .replace("queries", "pages")
        .replace('"one, two"', "https://other.test/"),
      "site.test"
    )
  );
});
test("readable, exact prefix wins and sibling hosts never match", () => {
  const properties = [
    { permissionLevel: "siteOwner", siteUrl: "sc-domain:example.com" },
    {
      permissionLevel: "siteRestrictedUser",
      siteUrl: "https://www.example.com/",
    },
    {
      permissionLevel: "siteUnverifiedUser",
      siteUrl: "https://unverified.test/",
    },
  ];
  assert.equal(
    propertyFor("www.example.com", properties),
    "https://www.example.com/"
  );
  assert.equal(
    propertyFor("agents.example.com", properties),
    "sc-domain:example.com"
  );
  assert.equal(propertyFor("badexample.com", properties), undefined);
  assert.equal(propertyFor("unverified.test", properties), undefined);
});
test("rollup uses clicks over impressions and impression-weighted rank", () => {
  const rows = [
    { clicks: 1, impressions: 10, position: 1 },
    { clicks: 4, impressions: 90, position: 11 },
  ];
  assert.deepEqual(summarize(rows), {
    clicks: 5,
    ctr: 5,
    impressions: 100,
    position: 10,
  });
});
test("reporting days respect Pacific midnight and calendar dates over DST", () => {
  const days = reportingDays(new Date("2026-03-12T05:00:00Z"));
  assert.equal(days.at(-1), "2026-03-08");
  assert.equal(days.length, 180);
  assert.equal(new Set(days).size, 180);
});
const sites = [{ host: "agents.decocereus.com" }, { host: "unknown.test" }];
const grant = JSON.stringify({
  client_id: "client",
  client_secret: "secret",
  refresh_token: "refresh",
});
test("missing access, revoked OAuth and upstream failures never appear as zero traffic", async (t) => {
  assert.equal((await sync(sites)).reports[0].status, "Google approval needed");
  t.mock.method(globalThis, "fetch", () =>
    Promise.resolve(Response.json({ error: "invalid_grant" }, { status: 400 }))
  );
  const report = await sync(sites, grant);
  assert.equal(report.reports[0].status, "Reconnect Google");
  assert.equal(report.at, "");
});
test("OAuth refresh, scoped web queries, independent totals and missing site", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", (url, opts) => {
    requests.push(url);
    if (url.includes("oauth2.")) {
      assert.equal(opts.body.get("grant_type"), "refresh_token");
      return Response.json({ access_token: "access" });
    }
    assert.equal(opts.headers.Authorization, "Bearer access");
    if (opts.method === "GET") {
      return Response.json({
        siteEntry: [
          {
            permissionLevel: "siteFullUser",
            siteUrl: "sc-domain:decocereus.com",
          },
        ],
      });
    }
    assert.ok(url.endsWith("sc-domain%3Adecocereus.com/searchAnalytics/query"));
    const body = JSON.parse(opts.body);
    assert.equal(body.dataState, "final");
    assert.equal(body.aggregationType, "byPage");
    const restriction = new RegExp(
      body.dimensionFilterGroups[0].filters[0].expression
    );
    assert.ok(restriction.test("https://agents.decocereus.com/"));
    assert.ok(!restriction.test("https://agents.decocereus.com/private"));
    assert.ok(!restriction.test("https://www.decocereus.com/"));
    const keys = [body.endDate];
    if (body.dimensions[1] === "query") {
      return Response.json({});
    }
    if (body.dimensions[1] === "page") {
      keys.push("https://agents.decocereus.com/");
    }
    return Response.json({
      rows: [{ clicks: 3, impressions: 38, keys, position: 5 }],
    });
  });
  const result = await sync(sites, grant);
  assert.equal(requests.length, 5);
  assert.equal(result.reports[0].days[0].clicks, 3);
  assert.equal(result.reports[0].pages[0].key, "/");
  assert.equal(result.reports[0].queries.length, 0);
  assert.equal(result.reports[1].status, "No verified property");
  assert.ok(!JSON.stringify(result).includes("secret"));
});

import { hostSitemaps, inspectPaths } from "../src/app/seo/health.ts";
import {
  clusters,
  compare,
  fortnight,
  period,
  queryRows,
  review,
} from "../src/app/seo/insights.ts";

const sampleDates = reportingDays(new Date("2026-12-27T12:00:00Z"));
const sample = (day, clicks = 1, impressions = 100, position = 8) => ({
  clicks,
  day,
  impressions,
  key: "setup",
  page: "/docs",
  position,
});
test("equal adjacent 7, 28 and 90 day reports handle missing history and weighted metrics", () => {
  const data = [
    { days: sampleDates.map((d) => sample(d)), pages: [], queries: [] },
  ];
  for (const range of [7, 28, 90]) {
    const now = period(data, sampleDates.slice(-range))[0].days;
    const previous = period(data, sampleDates.slice(-range * 2, -range))[0]
      .days;
    assert.equal(now.length, range);
    assert.equal(previous.length, range);
    assert.ok(previous.at(-1).day < now[0].day);
    assert.equal(compare(now, previous).impressions, 0);
  }
  assert.equal(compare([sample("today")], []), undefined);
  assert.equal(
    compare([sample("today")], [sample("yesterday", 0, 0, 0)]).ctr,
    undefined
  );
  assert.equal(compare([sample("today", 5)], [sample("yesterday")]).ctr, 4);
});
test("queries roll up per host and select the leading page before applying CTR and position cutoffs", () => {
  const rows = queryRows([
    {
      host: "a",
      queries: [
        sample("a", 1, 80, 5),
        { ...sample("b", 0, 20, 5), page: "/other" },
      ],
    },
    { host: "b", queries: [sample("a", 2, 100, 20)] },
  ]);
  const a = rows.find((r) => r.host === "a");
  const b = rows.find((r) => r.host === "b");
  assert.ok(a.low && a.near);
  assert.equal(a.page, "/docs");
  assert.ok(!b.low && b.near);
  assert.equal(
    queryRows([{ host: "c", queries: [sample("d", 0, 99, 20.1)] }])[0].low,
    false
  );
});
test("health checks isolate subdomains and retain other URLs when one inspection fails", async () => {
  const urls = hostSitemaps("site.test", [
    { errors: "2", path: "https://site.test/sitemap.xml" },
    { path: "https://other.site.test/sitemap.xml" },
  ]);
  assert.equal(urls.length, 1);
  assert.equal(urls[0].errors, 2);
  const result = await inspectPaths(
    "site.test",
    ["/", "/unknown"],
    "sc-domain:site.test",
    ({ inspectionUrl, siteUrl }) => {
      assert.equal(siteUrl, "sc-domain:site.test");
      if (inspectionUrl.endsWith("unknown")) {
        throw new Error("quota");
      }
      return Promise.resolve({
        inspectionResult: {
          indexStatusResult: { coverageState: "Indexed", verdict: "PASS" },
        },
      });
    }
  );
  assert.equal(result[0].verdict, "PASS");
  assert.equal(result[1].verdict, "UNKNOWN");
});
test("report rolls every fourteen days and selects up to three different URLs with evidence", () => {
  assert.equal(fortnight(sampleDates).length, 14);
  assert.equal(fortnight(sampleDates).at(-1), "2026-12-24");
  assert.deepEqual(
    fortnight(reportingDays(new Date("2027-01-09T12:00:00Z"))),
    fortnight(sampleDates)
  );
  assert.equal(
    fortnight(reportingDays(new Date("2027-01-10T12:00:00Z"))).at(-1),
    "2027-01-07"
  );
  const site = { host: "site.test", pages: [], sitemapSize: 1 };
  const reports = [
    {
      days: [],
      health: {
        inspections: [{ path: "/", status: "Blocked", verdict: "FAIL" }],
        maps: [],
      },
      host: site.host,
      pages: [],
      property: "sc-domain:site.test",
      queries: ["/a", "/b", "/c", "/b"].map((page, i) => ({
        ...sample("2026-12-22", 1, 150 + i),
        key: String(i),
        page,
      })),
    },
  ];
  const result = review({ dates: sampleDates, reports }, [site]);
  assert.deepEqual(
    result.items.map((item) => item.path),
    ["/", "/b", "/c"]
  );
  assert.deepEqual(
    review({ dates: sampleDates, reports: [] }, [site]).items,
    []
  );
});
test("exclude site navigation and directory cards from editorial link warnings", () => {
  const site = audit.sites.find((s) => s.host === "t3extensions.com");
  assert.ok(clusters(site).length > 0);
  for (const link of linkPlan(site).downward) {
    assert.ok(!["header", "footer", "nav", "directory"].includes(link.area));
  }
});
test("prioritize the sitemap index when several URLs are unknown and no submission is listed", () => {
  const site = { host: "t3extensions.com", pages: [], sitemapSize: 25 };
  const reports = [
    {
      days: [],
      health: {
        inspections: ["/docs", "/compare"].map((path) => ({
          path,
          status: "URL is unknown to Google",
          verdict: "NEUTRAL",
        })),
        maps: [],
      },
      host: site.host,
      pages: [],
      property: "sc-domain:t3extensions.com",
      queries: [],
    },
  ];
  const [item] = review({ dates: sampleDates, reports }, [site]).items;
  assert.equal(item.path, "/sitemap-index.xml");
  assert.ok(item.sitemaps.includes("sc-domain%3At3extensions.com"));
});

import {
  bySite,
  indexMessage,
  inspectionAdvice,
  priority,
  reportWindow,
  visibility,
} from "../src/app/seo/visibility.ts";

const demoSite = {
  host: "test.example",
  name: "Examples",
  pages: [
    { links: { "/new": ["body", "New"] }, path: "/" },
    { links: {}, path: "/new" },
  ],
  sitemapSize: 2,
};
const reportForTest = {
  days: [],
  health: {
    inspections: [
      { path: "/", verdict: "PASS" },
      { path: "/new", status: "URL is unknown to Google", verdict: "NEUTRAL" },
    ],
    maps: [{ downloaded: "2026-12-27", errors: 0, pending: false }],
  },
  host: demoSite.host,
  pages: [],
  property: "sc-domain:test.example",
  queries: [],
};
test("distinguish a processed sitemap from indexed pages and surface the incoming link", () => {
  const [row] = bySite([demoSite], [reportForTest]);
  assert.equal(row.coverage.indexed, 1);
  assert.equal(row.coverage.review, 1);
  assert.equal(inspectionAdvice(row, "/new").source.path, "/");
  assert.ok(indexMessage(row).text.includes("Give Google time"));
  const other = { ...row, site: { ...demoSite, pages: [] } };
  assert.ok(indexMessage(other).text.includes("couldn’t find a link"));
});
test("do not equate unavailable inspection results with a page missing from Google", () => {
  const result = visibility({
    ...reportForTest,
    health: { inspections: [{ path: "/", verdict: "UNKNOWN" }], maps: [] },
  });
  assert.equal(result.review, 0);
  assert.equal(result.unavailable, 1);
});
test("prioritize an actual sitemap error over a query opportunity and keep sparse data separate", () => {
  const reports = [{ ...reportForTest, queries: [sample("2026-12-24")] }];
  assert.equal(priority(bySite([demoSite], reports)).kind, "query");
  const error = {
    ...reports[0],
    health: { ...reports[0].health, maps: [{ errors: 1 }] },
  };
  assert.equal(priority(bySite([demoSite], [error])).kind, "index");
  assert.equal(reportWindow(reports).count, 0);
  assert.equal(
    reportWindow([{ days: [sample("2026-12-24", 0, 0, 0)] }]).count,
    1
  );
});
test("a fully indexed site needs no missing sitemap reminder", () => {
  const health = { inspections: [{ path: "/", verdict: "PASS" }], maps: [] };
  const reports = [{ ...reportForTest, health }];
  const site = { ...demoSite, pages: [] };
  assert.equal(review({ dates: sampleDates, reports }, [site]).items.length, 0);
});
