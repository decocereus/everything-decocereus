import { useState } from "react";
import { Icon } from "@/components/ui/icons.tsx";
import { Select } from "@/components/ui/select.tsx";
import { clusters, review } from "./insights.ts";
import type { Site } from "./model.ts";
import type { Report, SearchData } from "./search.ts";
import {
  bySite,
  indexMessage,
  inspectionAdvice,
  outcome,
  type Row,
  readableTitle,
  shortDate,
} from "./visibility.ts";

function Inbound({ row, path }: { row: Row; path: string }) {
  const evidence = inspectionAdvice(row, path);
  if (!evidence) {
    return null;
  }
  if (!evidence.source) {
    return (
      <p>
        No link from an indexed page showed up in this crawl. Check whether a
        relevant page can link here.
      </p>
    );
  }
  const { source } = evidence;
  return (
    <p>
      Already linked from{" "}
      <a
        href={`https://${row.site.host}${source.path}`}
        rel="noreferrer"
        target="_blank"
      >
        {readableTitle(source.title) || source.path}
      </a>
      , which Google has indexed. Give Google time to follow that link.
    </p>
  );
}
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
      <h2>Two-week review</h2>
      <p className="caption">
        {shortDate(dates[0])} – {shortDate(dates.at(-1) ?? dates[0])} · Includes
        the latest indexing checks.
      </p>
      {!items.length && <p>No changes to recommend from the available data.</p>}
      {items.map((item) => (
        <details key={item.host + item.path}>
          <summary>
            <span>
              <small>{sites.find((s) => s.host === item.host)?.name}</small>
              {item.action}
            </span>
            <Icon name="down" />
          </summary>
          <p>{item.evidence}</p>
          <a
            href={item.sitemaps ?? `https://${item.host}${item.path}`}
            rel="noreferrer"
            target="_blank"
          >
            {item.sitemaps ? "Google Sitemaps" : item.path} ↗
          </a>
        </details>
      ))}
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
        Each group covers one task. A higher score means the page descriptions
        have more in common.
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

const tones = {
  blocked: "watch",
  excluded: "watch",
  indexed: "ok",
  unavailable: "off",
  unseen: "watch",
};
const labels = {
  blocked: "Failed inspection",
  excluded: "Excluded",
  indexed: "Indexed",
  unavailable: "Unknown",
  unseen: "Not discovered",
};
function Coverage({ row }: { row: Row }) {
  const { site, report, coverage: c } = row;
  const { health } = report;
  const [filter, setFilter] = useState(c.review > 0 ? "review" : "all");
  const pages = (health?.inspections ?? []).filter((p) => {
    const status = outcome(p);
    if (filter === "review") {
      return status !== "indexed" && status !== "unavailable";
    }
    return filter === "all" || filter === status;
  });
  const options = [
    { label: `All pages (${c.total})`, value: "all" },
    { label: `Not indexed (${c.review})`, value: "review" },
    { label: `Indexed (${c.indexed})`, value: "indexed" },
    { label: `Unknown (${c.unavailable})`, value: "unavailable" },
  ];
  return (
    <section className="coverage">
      <div className="spread">
        <h3>{site.name}</h3>
        {!!report.property && (
          <a
            href={`https://search.google.com/search-console?resource_id=${encodeURIComponent(report.property)}`}
            rel="noreferrer"
            target="_blank"
          >
            Open Search Console ↗
          </a>
        )}
      </div>
      <p>{indexMessage(row).text}</p>
      {!!health && (
        <>
          <div className="map-status">
            {health.maps.map((m) => (
              <div key={m.url}>
                <a href={m.url} rel="noreferrer" target="_blank">
                  Sitemap ↗
                </a>{" "}
                · {m.pending ? "Processing" : "Processed"}
                {!!m.downloaded && ` on ${shortDate(m.downloaded)}`} ·{" "}
                {m.errors || m.warnings
                  ? `Errors ${m.errors} · Warnings ${m.warnings}`
                  : "No issues reported"}
              </div>
            ))}
            {!health.maps.length && (
              <span>
                {health.error ?? "No sitemap submission listed for this host."}
              </span>
            )}
            <span>{site.sitemapSize} URLs in the local sitemap check</span>
            {!!report.property && (
              <a
                href={`https://search.google.com/search-console/sitemaps?resource_id=${encodeURIComponent(report.property)}`}
                rel="noreferrer"
                target="_blank"
              >
                Google Sitemaps ↗
              </a>
            )}
          </div>
          <div className="spread scope-line">
            <strong>
              {c.indexed} of {c.total} indexed
            </strong>
            <Select
              ariaLabel={`Page status for ${site.name}`}
              onValueChange={setFilter}
              options={options}
              value={filter}
            />
          </div>
          <div className="sheet-list">
            {pages.map((page) => (
              <details className="url-entry" key={page.path}>
                <summary>
                  <span>
                    {readableTitle(
                      site.pages.find((p) => p.path === page.path)?.title ?? ""
                    ) || page.path}
                    <small>{page.path}</small>
                  </span>
                  <span
                    className="site-status"
                    data-state={tones[outcome(page)]}
                  >
                    {labels[outcome(page)]}
                  </span>
                  <Icon name="down" />
                </summary>
                <div className="url-detail">
                  <strong>{page.status}</strong>
                  <Inbound path={page.path} row={row} />
                  <span>
                    Last crawl ·{" "}
                    {page.crawled?.slice(0, 10) ?? "No date reported"}
                  </span>
                  <span>
                    Google’s preferred URL · {page.canonical ?? "None reported"}
                  </span>
                  <a
                    href={`https://${site.host}${page.path}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {site.host}
                    {page.path} ↗
                  </a>
                </div>
              </details>
            ))}
            {!pages.length && (
              <p className="empty">No pages match this filter.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export function HealthPanel({
  sites,
  reports,
}: {
  sites: Site[];
  reports: Report[];
}) {
  const rows = bySite(sites, reports);
  return (
    <section>
      <h2>Which pages can appear in Google?</h2>
      <p className="intro">
        Indexed pages can appear in results. A sitemap helps Google find URLs,
        but Google decides which ones to index.
      </p>
      {rows.map((row) =>
        rows.length === 1 ? (
          <Coverage key={row.site.host} row={row} />
        ) : (
          <details className="health-item" key={row.site.host}>
            <summary>
              <span>{row.site.name}</span>
              <span>
                {row.coverage.total
                  ? `${row.coverage.indexed} of ${row.coverage.total} indexed`
                  : row.report.status}
              </span>
              <Icon name="down" />
            </summary>
            <Coverage row={row} />
          </details>
        )
      )}
    </section>
  );
}
