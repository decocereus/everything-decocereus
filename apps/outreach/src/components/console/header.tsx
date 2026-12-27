"use client";

import Link from "next/link";
import { Icon, type IconName, Mark } from "@/components/ui/icons.tsx";
import { Tab, TabsList } from "@/components/ui/tabs.tsx";
import { timeWithSeconds } from "@/lib/time.ts";

export type ConnectionStatus = "live" | "connecting" | "reconnecting";
export type View = "leads" | "pipeline" | "calendar" | "activity";

const CONNECTION_LABEL: Record<ConnectionStatus, string> = {
  connecting: "Connecting",
  live: "Live",
  reconnecting: "Reconnecting",
};

const VIEWS: { icon: IconName; label: string; value: View }[] = [
  { icon: "leads", label: "Leads", value: "leads" },
  { icon: "pipeline", label: "Pipeline", value: "pipeline" },
  { icon: "calendar", label: "Calendar", value: "calendar" },
  { icon: "activity", label: "Activity", value: "activity" },
];

async function lock() {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
  window.location.replace("/login");
}

export function Header({
  connection,
  onAdd,
  onSetup,
  pausedAt,
  upcoming,
  waiting,
}: {
  connection: ConnectionStatus;
  onAdd: () => void;
  onSetup: () => void;
  pausedAt: number | null;
  upcoming: number | undefined;
  // Distinct lead and draft firms, before any search or filter.
  waiting: number | undefined;
}) {
  return (
    <>
      <header className="header">
        <div className="wrap header-row">
          <div className="brand">
            <Mark />
            <span>Outreach</span>
            <span
              aria-live="polite"
              className="conn"
              data-state={connection}
              title={
                connection === "live"
                  ? "Convex subscription connected. This says nothing about Cal.com delivery."
                  : undefined
              }
            >
              <span aria-hidden="true" className="conn-dot" />
              <span className="conn-label">{CONNECTION_LABEL[connection]}</span>
            </span>
          </div>
          <TabsList aria-label="Views" className="segment header-tabs">
            {VIEWS.map((view) => (
              <Tab className="segment-item" key={view.value} value={view.value}>
                <Icon name={view.icon} size={16} />
                {view.label}
                {view.value === "leads" && waiting !== undefined ? (
                  <span
                    className="count"
                    data-zero={waiting === 0 || undefined}
                  >
                    {waiting}
                    <span className="sr-only">
                      {waiting === 1 ? " lead waiting" : " leads waiting"}
                    </span>
                  </span>
                ) : null}
                {view.value === "calendar" && upcoming ? (
                  <span className="count">
                    {upcoming}
                    <span className="sr-only">
                      {upcoming === 1 ? " upcoming call" : " upcoming calls"}
                    </span>
                  </span>
                ) : null}
              </Tab>
            ))}
          </TabsList>
          <div className="header-actions">
            <Link className="btn-quiet press" href="/seo" prefetch={false}>
              SEO
            </Link>
            <button
              aria-label="Add prospect"
              className="btn-quiet press header-add"
              onClick={onAdd}
              type="button"
            >
              <Icon name="plus" size={16} />
              <span className="header-add-label">Prospect</span>
            </button>
            <button
              aria-label="Setup"
              className="btn-quiet press"
              onClick={onSetup}
              type="button"
            >
              <Icon name="setup" size={17} />
              <span className="hide-narrow">Setup</span>
            </button>
            <button
              aria-label="Lock"
              className="btn-icon press"
              onClick={lock}
              title="Lock"
              type="button"
            >
              <Icon name="lock" size={17} />
            </button>
          </div>
        </div>
      </header>
      {pausedAt === null ? null : (
        <div className="stale" role="status">
          <div className="wrap">
            {`Live updates paused. Showing data as of ${timeWithSeconds(pausedAt)}. Reconnecting…`}
          </div>
        </div>
      )}
    </>
  );
}
