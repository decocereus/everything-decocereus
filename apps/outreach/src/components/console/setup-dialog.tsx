"use client";

import { useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { DISPATCH_ORIGIN } from "@/lib/funnel.ts";
import { agentApiBase, agentInstructions } from "@/lib/leads.ts";
import { fullDateTime, timeWithSeconds } from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { CopyButton } from "./copy.tsx";
import type { EventDoc } from "./types.ts";

const WEBHOOK_URL = `${DISPATCH_ORIGIN}/api/webhooks/cal`;
const OPT_OUT_URL = `${DISPATCH_ORIGIN}/?internal=1`;
const TEST_TIMEOUT_MS = 20_000;
const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/prospects",
    purpose: "Check existing firms and skipped leads.",
  },
  {
    method: "POST",
    path: "/api/prospects/upsert",
    purpose: "Add or refresh a firm with research and drafts.",
  },
  {
    method: "PATCH",
    path: "/api/prospects",
    purpose: "Update selected prospect fields.",
  },
  { method: "GET", path: "/api/bookings", purpose: "Read bookings." },
  {
    method: "GET",
    path: "/api/summary",
    purpose: "Read the outreach summary.",
  },
] as const;

type Test =
  | { state: "idle" }
  | { state: "sending" }
  | { eventId: string; state: "waiting" }
  | { state: "timeout" }
  | { message: string; state: "failed" };

export function SetupDialog({
  convexUrl,
  events,
  lastWebhookAt,
  onOpenChange,
  open,
  token,
}: {
  convexUrl: string;
  // Every recent event, tests included, so the check works with tests hidden.
  events: EventDoc[] | undefined;
  lastWebhookAt: number | null | undefined;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  token: string;
}) {
  const sendTest = useMutation(api.outreach.sendTestEvent);
  const [test, setTest] = useState<Test>({ state: "idle" });
  const received =
    test.state === "waiting"
      ? events?.find((event) => event._id === test.eventId)
      : undefined;
  const waiting = test.state === "waiting" && !received;
  const busy = test.state === "sending" || waiting;

  useEffect(() => {
    if (!waiting) {
      return;
    }
    const id = window.setTimeout(
      () => setTest({ state: "timeout" }),
      TEST_TIMEOUT_MS
    );
    return () => window.clearTimeout(id);
  }, [waiting]);

  const handleSend = useCallback(async () => {
    if (busy) {
      return;
    }
    setTest({ state: "sending" });
    try {
      const { eventId } = await sendTest({ authToken: token });
      setTest({ eventId, state: "waiting" });
    } catch {
      setTest({
        message: "The test event didn’t go through.",
        state: "failed",
      });
    }
  }, [busy, sendTest, token]);

  let label = "Send test event";
  if (test.state === "sending") {
    label = "Sending…";
  } else if (waiting) {
    label = "Waiting for event…";
  } else if (test.state === "failed" || test.state === "timeout") {
    label = "Retry";
  } else if (received) {
    label = "Send again";
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogPortal>
        <DialogBackdrop className="scrim" />
        <DialogPopup className="dialog">
          <header className="dialog-head">
            <DialogTitle className="dialog-title">Setup</DialogTitle>
            <DialogClose aria-label="Close" className="btn-icon press">
              <Icon name="cancelled" size={18} />
            </DialogClose>
          </header>
          <div className="dialog-body">
            <section aria-labelledby="setup-webhook" className="setup-block">
              <h3 className="section-title" id="setup-webhook">
                Cal.com webhook
              </h3>
              <p className="url">{WEBHOOK_URL}</p>
              <div className="flex flex-wrap items-center gap-3">
                <CopyButton
                  accessibleName="Copy Cal.com webhook URL"
                  label="Copy URL"
                  text={WEBHOOK_URL}
                />
                <span className="meta text-muted">
                  {lastWebhookAt === undefined ? (
                    <span className="skeleton inline-block h-3 w-28 align-middle" />
                  ) : null}
                  {lastWebhookAt === null ? "No webhook received yet" : null}
                  {typeof lastWebhookAt === "number"
                    ? `Last received ${fullDateTime(lastWebhookAt)}`
                    : null}
                </span>
              </div>
            </section>
            <section aria-labelledby="setup-optout" className="setup-block">
              <h3 className="section-title" id="setup-optout">
                Exclude your browsers
              </h3>
              <p className="meta mt-1 text-secondary">
                Open this URL once in each browser you use to review prototypes,
                so your own visits aren’t counted.
              </p>
              <p className="url">{OPT_OUT_URL}</p>
              <CopyButton
                accessibleName="Copy internal-browser opt-out URL"
                label="Copy opt-out URL"
                text={OPT_OUT_URL}
              />
            </section>
            <AgentApi base={agentApiBase(convexUrl)} />
            <section aria-labelledby="setup-test" className="setup-block">
              <h3 className="section-title" id="setup-test">
                Test the live feed
              </h3>
              <p className="meta mt-1 text-secondary">
                Sends a flagged test view and waits for it to come back through
                the live subscription. It checks the activity feed, not Cal.com
                webhook delivery.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  aria-busy={busy || undefined}
                  className="btn press"
                  onClick={handleSend}
                  type="button"
                >
                  {label}
                </button>
                <span aria-live="polite" className="meta">
                  {received ? (
                    <span className="text-booked">
                      Test received at {timeWithSeconds(received.occurredAt)}
                    </span>
                  ) : null}
                  {test.state === "timeout" ? (
                    <span className="text-danger">
                      No event came back within 20 seconds.
                    </span>
                  ) : null}
                  {test.state === "failed" ? (
                    <span className="text-danger">{test.message}</span>
                  ) : null}
                </span>
              </div>
            </section>
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}

function AgentApi({ base }: { base: string }) {
  return (
    <section aria-labelledby="setup-agent" className="setup-block">
      <h3 className="section-title" id="setup-agent">
        Agent API
      </h3>
      <p className="meta mt-1 text-secondary">
        Agents add and update leads here with the bearer token from their local
        config. The token never appears in this app.
      </p>
      <p className="url">{base}</p>
      <table className="endpoints">
        <caption className="sr-only">Agent API endpoints</caption>
        <thead>
          <tr>
            <th scope="col">Endpoint</th>
            <th scope="col">Purpose</th>
          </tr>
        </thead>
        <tbody>
          {ENDPOINTS.map((endpoint) => (
            <tr key={`${endpoint.method} ${endpoint.path}`}>
              <td className="mono">
                <span className="endpoint-method">{endpoint.method}</span>{" "}
                {endpoint.path}
              </td>
              <td>{endpoint.purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <CopyButton
          accessibleName="Copy agent instructions"
          label="Copy agent instructions"
          text={agentInstructions(base)}
        />
        <span className="meta text-muted">No credentials included.</span>
      </div>
    </section>
  );
}
