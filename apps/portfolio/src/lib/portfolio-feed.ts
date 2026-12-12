import fallback from "./portfolio-feed-fallback.json" with { type: "json" };

export interface DeskProject {
  href: string | null;
  id: string;
  image: { fit: "contain" | "cover"; src: string } | null;
  name: string;
  note: string;
}

export interface ProviderUsage {
  firstDay: string;
  name: string;
  tokens: number;
}

export interface AgentUsage {
  activeDays: number;
  providers: ProviderUsage[];
  since: string;
  until: string;
}

export interface PortfolioFeed {
  projects: DeskProject[];
  updatedAt: string;
  usage: AgentUsage;
  version: 1;
}

export const FEED_PATHNAME = "portfolio-feed.json";
export const BLOB_ORIGIN =
  "https://siluodok1dgxw4vk.public.blob.vercel-storage.com";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isDay(value: unknown) {
  return typeof value === "string" && DAY_PATTERN.test(value);
}

function isImage(value: unknown) {
  return (
    isRecord(value) &&
    (value.fit === "contain" || value.fit === "cover") &&
    isText(value.src) &&
    value.src.startsWith(`${BLOB_ORIGIN}/`)
  );
}

function isProject(value: unknown) {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.name) &&
    isText(value.note) &&
    (value.href === null ||
      (isText(value.href) && value.href.startsWith("https://"))) &&
    (value.image === null || isImage(value.image))
  );
}

function isProvider(value: unknown) {
  return (
    isRecord(value) &&
    isText(value.name) &&
    isDay(value.firstDay) &&
    Number.isSafeInteger(value.tokens) &&
    Number(value.tokens) > 0
  );
}

export function isPortfolioFeed(value: unknown): value is PortfolioFeed {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isText(value.updatedAt) &&
    !Number.isNaN(Date.parse(value.updatedAt)) &&
    Array.isArray(value.projects) &&
    value.projects.length > 0 &&
    value.projects.length <= 4 &&
    value.projects.every(isProject) &&
    isRecord(value.usage) &&
    isDay(value.usage.since) &&
    isDay(value.usage.until) &&
    Number.isSafeInteger(value.usage.activeDays) &&
    Array.isArray(value.usage.providers) &&
    value.usage.providers.length > 0 &&
    value.usage.providers.every(isProvider)
  );
}

export async function getPortfolioFeed(): Promise<PortfolioFeed> {
  try {
    const response = await fetch(`${BLOB_ORIGIN}/${FEED_PATHNAME}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) {
      const payload: unknown = await response.json();
      if (isPortfolioFeed(payload)) {
        return payload;
      }
    }
  } catch {
    // The committed copy keeps the page complete when Blob is unreachable.
  }
  return fallback as PortfolioFeed;
}
