import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

const T3 = join(homedir(), ".t3/bin/t3");
const RUNTIME = join(homedir(), ".t3/userdata/server-runtime.json");
const DAY_MS = 86_400_000;
const WINDOW_DAYS = 90;
const REQUEST_TIMEOUT_MS = 180_000;

export const TIME_ZONE = "Asia/Kolkata";

const PROVIDER_NAMES = {
  antigravity: "Antigravity",
  claude: "Claude",
  codex: "Codex",
  cursor: "Cursor",
  grok: "Grok",
  muse: "Muse",
  opencode: "OpenCode",
  pi: "Pi",
};

function usageWindow(now) {
  const until = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
  }).format(now);
  const since = new Date(Date.parse(until) - (WINDOW_DAYS - 1) * DAY_MS)
    .toISOString()
    .slice(0, 10);
  return { since, until };
}

function requestSummary(origin, token, window) {
  const url = new URL("/ws?orchestrationProtocol=2", origin);
  url.protocol = "ws:";
  const socket = new WebSocket(url, {
    headers: { authorization: `Bearer ${token}` },
  });
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("T3 Code did not return usage in time")),
      REQUEST_TIMEOUT_MS
    );
    timeout.unref();
    socket.onerror = () =>
      reject(new Error("T3 Code refused the usage connection"));
    socket.onclose = () =>
      reject(new Error("T3 Code closed the usage connection"));
    socket.onopen = () =>
      socket.send(
        JSON.stringify({
          _tag: "Request",
          headers: [],
          id: "1",
          payload: {
            awaitRefresh: true,
            resolution: "day",
            sinceDay: window.since,
            timeZone: TIME_ZONE,
            untilDay: window.until,
          },
          tag: "server.getUsageSummary",
        })
      );
    socket.onmessage = ({ data }) => {
      const message = [JSON.parse(data)]
        .flat()
        .find(({ _tag }) => _tag === "Exit" || _tag === "Defect");
      if (!message) {
        return;
      }
      if (message.exit?._tag === "Success") {
        resolve(message.exit.value);
      } else {
        reject(new Error("T3 Code could not read usage"));
      }
    };
  }).finally(() => socket.close());
}

export function summarizeUsage(summary, { since, until }) {
  const failed = summary.sources.filter(
    ({ status }) => status !== "ok" && status !== "missing"
  );
  if (failed.length > 0 || summary.accessRequests?.length > 0) {
    throw new Error("T3 Code returned incomplete usage");
  }
  const days = new Set();
  const providers = new Map();
  for (const { day, provider, totals } of summary.buckets) {
    // T3 already counts reasoning tokens inside output tokens.
    const tokens =
      totals.uncachedInputTokens +
      totals.cachedInputTokens +
      totals.cacheCreationTokens +
      totals.outputTokens;
    if (tokens === 0) {
      continue;
    }
    days.add(day);
    const usage = providers.get(provider);
    providers.set(provider, {
      firstDay: usage && usage.firstDay < day ? usage.firstDay : day,
      name: PROVIDER_NAMES[provider] ?? provider,
      tokens: (usage?.tokens ?? 0) + tokens,
    });
  }
  return {
    activeDays: days.size,
    providers: [...providers.values()].sort((a, b) => b.tokens - a.tokens),
    since,
    until,
  };
}

export async function readUsage(now = new Date()) {
  const { origin } = JSON.parse(await readFile(RUNTIME, "utf8"));
  const window = usageWindow(now);
  const { stdout } = await run(T3, [
    "auth",
    "session",
    "issue",
    "--scope",
    "diagnostics:read",
    "--ttl",
    "5m",
    "--label",
    "Portfolio usage",
    "--json",
  ]);
  const session = JSON.parse(stdout);
  try {
    return summarizeUsage(
      await requestSummary(origin, session.token, window),
      window
    );
  } finally {
    await run(T3, ["auth", "session", "revoke", session.sessionId]);
  }
}
