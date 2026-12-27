"use client";
import { useCallback, useState } from "react";
import { importSearch } from "./csv.ts";

export function SearchConsole({ host }: { host: string }) {
  if (host === "all") {
    return (
      <p className="empty">
        Choose a product above to view a Google Search Console export.
      </p>
    );
  }
  return <Import host={host} key={host} />;
}
function Import({ host }: { host: string }) {
  const [report, setReport] = useState<ReturnType<typeof importSearch>>();
  const [error, setError] = useState("");
  const loadFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      setReport(undefined);
      setError("");
      if (!file) {
        return;
      }
      try {
        if (file.size > 3_000_000) {
          throw new Error("Choose a CSV under 3 MB.");
        }
        setReport(importSearch(await file.text(), host));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read CSV.");
      }
    },
    [host]
  );
  return (
    <div className="import">
      <h2>Google Search Console · {host}</h2>
      <p>
        For a separate CSV comparison, open{" "}
        <a
          href={
            "https://search.google.com/search-console/performance/search-analytics?resource_id=" +
            encodeURIComponent(`https://${host}/`)
          }
          rel="noreferrer"
          target="_blank"
        >
          Performance ↗
        </a>{" "}
        and export Pages.csv or Queries.csv in English. Select the file for this
        site. Data stays in this tab and uses the export’s date range,
        independent of the live report.
      </p>
      <input
        accept=".csv"
        aria-label="Search Console CSV"
        onChange={loadFile}
        type="file"
      />
      {error.length > 0 && <p role="alert">{error}</p>}
      {!!report && (
        <div className="seo-table">
          <table>
            <thead>
              <tr>
                <th>{report.title}</th>
                <th>Clicks</th>
                <th>Impressions</th>
                <th>CTR</th>
                <th>Position</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((r) => (
                <tr key={r.label}>
                  <td>{r.label}</td>
                  <td>{r.clicks}</td>
                  <td>{r.impressions}</td>
                  <td>{r.ctr}</td>
                  <td>{r.position}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
