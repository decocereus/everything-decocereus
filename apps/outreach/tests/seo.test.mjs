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
  assert.equal(days.length, 28);
  assert.equal(new Set(days).size, 28);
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
