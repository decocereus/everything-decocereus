export interface Page {
  canonical: string;
  code: number;
  description: string;
  links: Partial<Record<string, string[]>>;
  mapped: boolean;
  noindex: boolean;
  path: string;
  similarity: Partial<Record<string, number>>;
  tier: number;
  title: string;
  topics: string[];
}
export interface Site {
  host: string;
  name: string;
  pages: Page[];
  sitemapSize: number;
}
export interface Entry {
  clicks: number;
  day: string;
  impressions: number;
  key: string;
  page?: string;
  position: number;
}
export function summarize(rows: Entry[]) {
  let clicks = 0,
    impressions = 0,
    ranked = 0;
  for (const row of rows) {
    clicks += row.clicks;
    impressions += row.impressions;
    ranked += row.position * row.impressions;
  }
  return {
    clicks,
    ctr: impressions ? (100 * clicks) / impressions : 0,
    impressions,
    position: impressions ? ranked / impressions : 0,
  };
}
export function groupRows(rows: Entry[]) {
  const map = new Map<string, Entry[]>();
  for (const row of rows) {
    const group = map.get(row.key) ?? [];
    group.push(row);
    map.set(row.key, group);
  }
  return Array.from(map, ([key, entries]) => ({
    key,
    ...summarize(entries),
  })).sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);
}
const trailingSlash = /\/$/;
export function issues(site: Site, page: Page) {
  const list: string[] = [];
  if (page.code !== 200) {
    list.push(`HTTP ${page.code}`);
  }
  if (page.noindex) {
    list.push("Noindex");
  }
  if (!page.title) {
    list.push("Missing title");
  }
  if (!page.canonical) {
    list.push("No canonical");
  } else if (
    page.canonical.replace(trailingSlash, "") !==
    `https://${site.host}${page.path}`.replace(trailingSlash, "")
  ) {
    list.push("Canonical differs");
  }
  if (!page.mapped) {
    list.push("Outside sitemap");
  }
  if (page.path !== "/" && !site.pages.some((p) => p.links[page.path])) {
    list.push("No incoming link found");
  }
  return list;
}

const anchorBreak = / for T3 Code| by [A-Z]| [—|] /;
function suggestion(from: Page, to: Page) {
  const topic = from.topics.find((t) => to.topics.includes(t));
  if (!topic) {
    return [];
  }
  const score = from.similarity[to.path] ?? 0;
  if (
    !to.tier ||
    to.tier > from.tier ||
    from.path === to.path ||
    from.links[to.path] ||
    score < 50
  ) {
    return [];
  }
  const [anchor] = to.title.split(anchorBreak);
  return [{ anchor, from, score, to, topic }];
}
export function linkPlan(site: Site) {
  const sources = site.pages.filter((page) => page.tier > 0);
  const suggested = sources.flatMap((from) =>
    site.pages
      .flatMap((to) => suggestion(from, to))
      .sort((a, b) => b.score - a.score)
      .slice(0, 1)
  );
  const downward = sources.flatMap((from) =>
    site.pages.flatMap((to) => {
      const existing = from.links[to.path];
      if (!existing || to.tier <= from.tier) {
        return [];
      }
      const [area, anchor] = existing;
      if (["nav", "header", "footer", "directory"].includes(area)) {
        return [];
      }
      return [{ anchor, area, from, to }];
    })
  );
  return { downward, suggested: suggested.sort((a, b) => b.score - a.score) };
}
