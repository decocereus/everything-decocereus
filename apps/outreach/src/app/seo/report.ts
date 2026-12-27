import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import audit from "./audit.json" with { type: "json" };
import { type SearchData, sync } from "./search.ts";

class IncompleteSync extends Error {
  readonly data: SearchData;
  constructor(data: SearchData) {
    super("Search Console is not ready");
    this.data = data;
  }
}

// Both the daily cron and authenticated page fill the same cache. Never cache tokens.
export function report() {
  const grant = process.env.GSC_OAUTH;
  const hosts = audit.sites.map(({ host, pages }) => ({
    host,
    pages: pages.map(({ path }) => ({ path })),
  }));
  if (!grant) {
    return sync(hosts, undefined);
  }
  const identity = createHash("sha256").update(grant).digest("hex");
  const windowId = String(Math.floor(Date.now() / 21_600_000));
  return unstable_cache(
    async () => {
      const data = await sync(hosts, grant);
      // Next stores successful returns only. Let the next request retry setup and API errors.
      if (
        !data.reports.some((r) => r.property) ||
        data.reports.some(
          (r) => !r.property && r.status !== "No verified property"
        )
      ) {
        throw new IncompleteSync(data);
      }
      return data;
    },
    ["gsc-web-v2", identity, JSON.stringify(hosts), windowId],
    { revalidate: 21_600 }
  )().catch((error: unknown) => {
    if (error instanceof IncompleteSync) {
      return error.data;
    }
    throw error;
  });
}
