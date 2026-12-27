import { clusters, review } from "./insights.ts";
import type { Site } from "./model.ts";
import type { Report, SearchData } from "./search.ts";

export function Fortnight({
  data,
  sites,
}: {
  data: SearchData;
  sites: Site[];
}) {
  const { dates, items } = review(data, sites);
  return (
    <section className="brief">
      <h2>Fortnightly review</h2>
      <p>
        {dates[0]} – {dates.at(-1)} · Updated every 14 days using finalized
        search data. Health checks and links use the latest available snapshot.
      </p>
      <ol>
        {items.map((item) => (
          <li key={item.host + item.path}>
            <div>
              <a
                href={`https://${item.host}${item.path}`}
                rel="noreferrer"
                target="_blank"
              >
                {item.host}
                {item.path} ↗
              </a>
              <h3>{item.action}</h3>
              <p>{item.evidence}</p>
              {!!item.sitemaps && (
                <a href={item.sitemaps} rel="noreferrer" target="_blank">
                  Open Google Sitemaps ↗
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
      {items.length < 3 && (
        <p>
          Fewer than three opportunities have supporting evidence for this
          selection.
        </p>
      )}
      <details>
        <summary>How changes are prioritized</summary>
        <p>
          Sitemap errors, multiple unknown URLs without a reported sitemap and
          homepage coverage come first, then weak click-through rates, other
          coverage issues, rankings within reach, missing submissions and
          contextual links. Queries within a group are sorted by impressions.
          Only one action per URL appears.
        </p>
      </details>
    </section>
  );
}

export function Clusters({ sites }: { sites: Site[] }) {
  const groups = sites.flatMap((s) =>
    clusters(s).map((c) => ({ ...c, host: s.host }))
  );
  if (!groups.length) {
    return <p>No shared topics yet for this selection.</p>;
  }
  return (
    <details>
      <summary>Topic clusters · {groups.length}</summary>
      <p>
        Pages share a task. The score is their average pairwise embedding
        similarity × 100.
      </p>
      {groups.map((g) => (
        <div className="cluster" key={g.host + g.topic}>
          <h3>
            {g.topic} · {g.mean}
          </h3>
          <p>{g.host}</p>
          {g.pages.map((p) => (
            <a
              href={`https://${g.host}${p.path}`}
              key={p.path}
              rel="noreferrer"
              target="_blank"
            >
              {p.path}
            </a>
          ))}
        </div>
      ))}
    </details>
  );
}
function Coverage({ report, site }: { report: Report; site: Site }) {
  const { health } = report;
  const pages = health?.inspections ?? [];
  const passing = pages.filter((p) => p.verdict === "PASS").length;
  return (
    <details className="health-item">
      <summary>
        {site.name} ·{" "}
        {health
          ? `${passing} of ${pages.length} URLs passed inspection`
          : report.status}
      </summary>
      <p>
        {site.sitemapSize} sitemap URLs in the local crawl.{" "}
        {!!report.property && (
          <a
            href={`https://search.google.com/search-console/sitemaps?resource_id=${encodeURIComponent(report.property)}`}
            rel="noreferrer"
            target="_blank"
          >
            Open Google Sitemaps ↗
          </a>
        )}
      </p>
      {!!health && (
        <>
          {health.maps.map((map) => (
            <p key={map.url}>
              <a href={map.url} rel="noreferrer" target="_blank">
                {map.url}
              </a>{" "}
              · {map.pending ? "Pending" : "Processed"} · {map.errors} errors ·{" "}
              {map.warnings} warnings · Last read{" "}
              {map.downloaded?.slice(0, 10) ?? "unknown"}
            </p>
          ))}
          {health.maps.length === 0 && (
            <p>
              {health.error ?? "No submitted sitemap reported for this host."}
            </p>
          )}
          <div className="seo-table">
            <table>
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Google coverage</th>
                  <th>Last crawl</th>
                  <th>Google canonical</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.path}>
                    <td>
                      <a
                        href={`https://${site.host}${p.path}`}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {p.path}
                      </a>
                    </td>
                    <td>{p.status}</td>
                    <td>{p.crawled?.slice(0, 10) ?? "—"}</td>
                    <td>{p.canonical ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </details>
  );
}
export function HealthPanel({
  sites,
  reports,
}: {
  sites: Site[];
  reports: Report[];
}) {
  return (
    <section className="brief">
      <h2>Indexing and sitemaps</h2>
      <p>
        Google’s indexed version of each audited URL. Unavailable inspections
        are listed separately from exclusions. This view is independent of the
        selected period.
      </p>
      {sites.map((site) => {
        const report = reports.find((r) => r.host === site.host);
        return report ? (
          <Coverage key={site.host} report={report} site={site} />
        ) : null;
      })}
    </section>
  );
}
