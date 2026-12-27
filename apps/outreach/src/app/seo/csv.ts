const field = /"((?:[^"]|"")*)"|([^,\r\n]+)|(,)|(\r?\n)/g;
export function importSearch(text: string, host: string) {
  const records: string[][] = [];
  let row = [""];
  for (const match of text.trim().matchAll(field)) {
    if (match[4]) {
      records.push(row);
      row = [""];
    } else if (match[3]) {
      row.push("");
    } else {
      row[row.length - 1] += (match[1] ?? match[2]).replaceAll('""', '"');
    }
  }
  records.push(row);
  const [head, ...values] = records;
  const [title] = head;
  const byPage = title === "Top pages";
  if (
    !(byPage || title === "Top queries") ||
    head.slice(1, 5).join(",") !== "Clicks,Impressions,CTR,Position" ||
    head.length !== 5
  ) {
    throw new Error(
      "Choose a non-comparison Pages.csv or Queries.csv export in English."
    );
  }
  const rows = values.map(([label, clicks, impressions, ctr, position]) => {
    if (byPage && new URL(label).hostname !== host) {
      throw new Error(
        "The export includes a different hostname. Filter by page in Search Console first."
      );
    }
    if (
      !(
        label &&
        clicks &&
        impressions &&
        ctr &&
        position &&
        [clicks, impressions, ctr.replace("%", ""), position].every((v) =>
          Number.isFinite(Number(v))
        )
      )
    ) {
      throw new Error("Check the columns in the export.");
    }
    return { clicks, ctr, impressions, label, position };
  });
  return {
    rows: rows.sort((a, b) => Number(b.impressions) - Number(a.impressions)),
    title,
  };
}
