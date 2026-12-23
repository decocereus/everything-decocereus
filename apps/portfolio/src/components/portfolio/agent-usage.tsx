import type { CSSProperties } from "react";
import type { AgentUsage as Usage } from "@/lib/portfolio-feed.ts";
import styles from "./agent-usage.module.css";

const DAY_MS = 86_400_000;
const LATE_START_DAYS = 14;

const DAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const TOKEN_FORMATTER = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  notation: "compact",
});

function formatDay(day: string) {
  return DAY_FORMATTER.format(new Date(day));
}

function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

// The largest share takes the brand color. Every block has an outline, so none rely on color alone.
const FILLS = ["var(--blue)", "var(--accent)", "var(--sky)", "var(--ink)"];

export function AgentUsage({ usage }: { usage: Usage }) {
  const total = usage.providers.reduce((sum, { tokens }) => sum + tokens, 0);
  const providers = usage.providers.map((provider, index) => ({
    ...provider,
    style: {
      "--fill": FILLS[index % FILLS.length],
      "--share": provider.tokens / total,
    } as CSSProperties,
  }));
  const lateStarts = usage.providers.filter(
    ({ firstDay }) => daysBetween(usage.since, firstDay) > LATE_START_DAYS
  );

  return (
    <section aria-labelledby="usage-title" className={styles.usage}>
      <div className={styles.heading}>
        <h2 id="usage-title">Agent usage</h2>
        <p>
          {formatDay(usage.since)} to {formatDay(usage.until)}
        </p>
      </div>
      <p className={styles.summary}>
        I used {TOKEN_FORMATTER.format(total)} tokens across {usage.activeDays}{" "}
        of the last {daysBetween(usage.since, usage.until) + 1} days.
      </p>
      <div aria-hidden="true" className={styles.bar}>
        {providers.map(({ name, style }) => (
          <span key={name} style={style} />
        ))}
      </div>
      <dl className={styles.providers}>
        {providers.map(({ name, style, tokens }) => (
          <div key={name} style={style}>
            <dt>{name}</dt>
            <dd>{TOKEN_FORMATTER.format(tokens)}</dd>
          </div>
        ))}
      </dl>
      {lateStarts.length > 0 ? (
        <p className={styles.footnote}>
          {lateStarts
            .map(
              ({ firstDay, name }) =>
                `${name} data starts ${formatDay(firstDay)}.`
            )
            .join(" ")}
        </p>
      ) : null}
    </section>
  );
}
