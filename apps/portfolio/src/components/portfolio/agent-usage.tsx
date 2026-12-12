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

export function AgentUsage({ usage }: { usage: Usage }) {
  const total = usage.providers.reduce((sum, { tokens }) => sum + tokens, 0);
  const lateStarts = usage.providers.filter(
    ({ firstDay }) => daysBetween(usage.since, firstDay) > LATE_START_DAYS
  );

  return (
    <section aria-labelledby="usage-title" className={styles.section}>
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
      <dl className={styles.providers}>
        {usage.providers.map(({ name, tokens }) => (
          <div key={name}>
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
