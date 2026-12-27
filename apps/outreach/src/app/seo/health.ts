export interface Inspection {
  canonical?: string;
  crawled?: string;
  path: string;
  status: string;
  verdict: string;
}
export interface Submission {
  downloaded?: string;
  errors: number;
  pending: boolean;
  url: string;
  warnings: number;
}
export interface Health {
  error?: string;
  inspections: Inspection[];
  maps: Submission[];
}

interface SitemapRow {
  errors?: string;
  isPending?: boolean;
  lastDownloaded?: string;
  path: string;
  warnings?: string;
}
export function hostSitemaps(host: string, rows: SitemapRow[]): Submission[] {
  return rows
    .filter((row) => new URL(row.path).origin === `https://${host}`)
    .map((row) => ({
      downloaded: row.lastDownloaded,
      errors: Number(row.errors ?? 0),
      pending: !!row.isPending,
      url: row.path,
      warnings: Number(row.warnings ?? 0),
    }));
}

export async function inspectPaths(
  host: string,
  paths: string[],
  property: string,
  send: (body: object) => Promise<unknown>
) {
  const pending = paths.slice();
  const results: Inspection[] = [];
  async function worker() {
    for (let path = pending.shift(); path; path = pending.shift()) {
      try {
        // biome-ignore lint/performance/noAwaitInLoops: Limit concurrent URL inspections for each property.
        const response = (await send({
          inspectionUrl: `https://${host}${path}`,
          languageCode: "en-US",
          siteUrl: property,
        })) as {
          inspectionResult?: {
            indexStatusResult?: {
              verdict?: string;
              coverageState?: string;
              lastCrawlTime?: string;
              googleCanonical?: string;
            };
          };
        };
        const result = response.inspectionResult?.indexStatusResult;
        results.push({
          canonical: result?.googleCanonical,
          crawled: result?.lastCrawlTime,
          path,
          status: result?.coverageState ?? "No coverage information",
          verdict: result?.verdict ?? "UNKNOWN",
        });
      } catch {
        results.push({
          path,
          status: "Inspection unavailable",
          verdict: "UNKNOWN",
        });
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, paths.length) }, worker));
  return results.sort((a, b) => a.path.localeCompare(b.path));
}
