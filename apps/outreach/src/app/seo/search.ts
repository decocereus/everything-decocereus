import { type Health, hostSitemaps, inspectPaths } from "./health.ts";
import type { Entry, Site } from "./model.ts";

const endpoint = "https://www.googleapis.com/webmasters/v3/sites";
const scope = "https://www.googleapis.com/auth/webmasters.readonly";
const dayMs = 86_400_000;
const pacific = new Intl.DateTimeFormat("en-CA", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Los_Angeles",
  year: "numeric",
});
export function reportingDays(now: Date) {
  const today = pacific.format(now);
  return Array.from({ length: 180 }, (_, i) =>
    new Date(Date.parse(today) - (182 - i) * dayMs).toISOString().slice(0, 10)
  );
}
interface Property {
  permissionLevel: string;
  siteUrl: string;
}
export function propertyFor(host: string, properties: Property[]) {
  const permitted = new Set(
    properties
      .filter((p) =>
        ["siteOwner", "siteFullUser", "siteRestrictedUser"].includes(
          p.permissionLevel
        )
      )
      .map((p) => p.siteUrl)
  );
  const parts = host.split(".");
  const domainKeys = parts
    .slice(0, -1)
    .map((_, i) => `sc-domain:${parts.slice(i).join(".")}`);
  return [`https://${host}/`, ...domainKeys].find((key) => permitted.has(key));
}
export interface Report {
  days: Entry[];
  health?: Health;
  host: string;
  pages: Entry[];
  property?: string;
  queries: Entry[];
  status: string;
}
export interface SearchData {
  at: string;
  dates: string[];
  reports: Report[];
}
class SearchError extends Error {}
function explain(error: unknown) {
  return error instanceof SearchError ? error.message : "Sync failed";
}

async function tokenFor(grant: string) {
  const credentials: unknown = JSON.parse(grant);
  if (
    !credentials ||
    typeof credentials !== "object" ||
    !(
      "client_id" in credentials &&
      "client_secret" in credentials &&
      "refresh_token" in credentials
    )
  ) {
    throw new SearchError("Reconnect Google");
  }
  const { client_id, client_secret, refresh_token } = credentials;
  if (
    typeof client_id !== "string" ||
    typeof client_secret !== "string" ||
    typeof refresh_token !== "string" ||
    !(client_id && client_secret && refresh_token)
  ) {
    throw new SearchError("Reconnect Google");
  }
  const response = await fetch("https://oauth2.googleapis.com/token", {
    body: new URLSearchParams({
      client_id,
      client_secret,
      grant_type: "refresh_token",
      refresh_token,
    }),
    cache: "no-store",
    method: "POST",
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (
    !(response.ok && data.access_token) ||
    (data.scope && data.scope !== scope)
  ) {
    throw new SearchError("Reconnect Google");
  }
  return data.access_token as string;
}

async function request(token: string, path: string, body?: object) {
  const url =
    path === "inspect"
      ? "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect"
      : endpoint + path;
  const res = await fetch(url, {
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    method: body ? "POST" : "GET",
    signal: AbortSignal.timeout(11_000),
  });
  const data = await res.json();
  if (res.ok) {
    return data;
  }
  if (res.status === 401) {
    throw new SearchError("Reconnect Google");
  }
  if (res.status === 403) {
    const disabled =
      data.error?.errors?.[0]?.reason === "accessNotConfigured" ||
      data.error?.details?.some(
        (d: { reason: string }) => d.reason === "SERVICE_DISABLED"
      );
    throw new SearchError(
      disabled ? "Enable Search Console API" : "Access denied"
    );
  }
  throw new SearchError(
    res.status === 429 ? "Google quota reached" : "Sync failed"
  );
}
interface Row {
  clicks: number;
  impressions: number;
  keys: string[];
  position: number;
}
type Dimension = "page" | "query" | "date";
function normalize(row: Row, dimension: Dimension): Entry {
  const [day, key, page] = row.keys;
  if (
    !([row.clicks, row.impressions, row.position].every(Number.isFinite) && day)
  ) {
    throw new SearchError("Invalid Google response");
  }
  return {
    clicks: row.clicks,
    day,
    impressions: row.impressions,
    key: dimension === "page" ? new URL(key).pathname : (key ?? ""),
    page: page ? new URL(page).pathname : undefined,
    position: row.position,
  };
}
async function readRows(
  token: string,
  property: string,
  host: string,
  dates: string[],
  dimension: Dimension
) {
  const rows: Entry[] = [];
  const expression = `^https://${host.replaceAll(".", "\\.")}/${host === "agents.decocereus.com" ? "$" : ""}`;
  const body = {
    aggregationType: "byPage",
    dataState: "final",
    dimensionFilterGroups: [
      {
        filters: [
          { dimension: "page", expression, operator: "includingRegex" },
        ],
      },
    ],
    dimensions: {
      date: ["date"],
      page: ["date", "page"],
      query: ["date", "query", "page"],
    }[dimension],
    endDate: dates.at(-1),
    rowLimit: 25_000,
    startDate: dates[0],
    type: "web",
  };
  const path = `/${encodeURIComponent(property)}/searchAnalytics/query`;
  for (let startRow = 0; startRow < 100_000; startRow += body.rowLimit) {
    // biome-ignore lint/performance/noAwaitInLoops: The last page determines whether another request is needed.
    const data = await request(token, path, { ...body, startRow });
    const batch: Row[] = data.rows ?? [];
    for (const row of batch) {
      rows.push(normalize(row, dimension));
    }
    if (batch.length < body.rowLimit) {
      return rows;
    }
  }
  throw new SearchError("Result limit reached");
}
function empty(host: string, status: string): Report {
  return { days: [], host, pages: [], queries: [], status };
}
type Source = Pick<Site, "host"> & {
  pages?: Pick<Site["pages"][number], "path">[];
};
async function healthFor(
  site: Source,
  property: string,
  token: string
): Promise<Health> {
  const paths = (site.pages ?? []).map((p) => p.path);
  const inspections = inspectPaths(site.host, paths, property, (body) =>
    request(token, "inspect", body)
  );
  try {
    const result = await request(
      token,
      `/${encodeURIComponent(property)}/sitemaps`
    );
    return {
      inspections: await inspections,
      maps: hostSitemaps(site.host, result.sitemap ?? []),
    };
  } catch (error) {
    return { error: explain(error), inspections: await inspections, maps: [] };
  }
}
async function readSite(
  token: string,
  properties: Property[],
  site: Source,
  dates: string[]
): Promise<Report> {
  const { host } = site;
  const property = propertyFor(host, properties);
  if (!property) {
    return empty(host, "No verified property");
  }
  try {
    const [days, pages, queries, health] = await Promise.all([
      readRows(token, property, host, dates, "date"),
      readRows(token, property, host, dates, "page"),
      readRows(token, property, host, dates, "query"),
      site.pages ? healthFor(site, property, token) : undefined,
    ]);
    return {
      days,
      health,
      host,
      pages,
      property,
      queries,
      status: days.length ? "Connected" : "No results",
    };
  } catch (error) {
    return empty(host, explain(error));
  }
}
export async function sync(
  sites: Source[],
  grant: string | undefined,
  now = new Date()
): Promise<SearchData> {
  const dates = reportingDays(now);
  try {
    if (!grant) {
      throw new SearchError("Google approval needed");
    }
    const token = await tokenFor(grant);
    const { siteEntry = [] } = await request(token, "");
    const reports = await Promise.all(
      sites.map((s) => readSite(token, siteEntry, s, dates))
    );
    return { at: now.toISOString(), dates, reports };
  } catch (error) {
    return {
      at: "",
      dates,
      reports: sites.map((s) => empty(s.host, explain(error))),
    };
  }
}
