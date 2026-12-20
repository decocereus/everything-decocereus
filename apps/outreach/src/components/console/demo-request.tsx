"use client";

import { useMutation } from "convex/react";
import { useCallback, useState } from "react";
import { api } from "../../../convex/_generated/api.js";
import type { ProspectDoc } from "./types.ts";

// Flags a firm for an agent to build its prototype. Shows the wanted state while it saves.
export function DemoRequest({
  describedBy,
  prospect,
  token,
}: {
  describedBy?: string;
  prospect: ProspectDoc;
  token: string;
}) {
  const save = useMutation(api.outreach.setDemoRequested);
  const [pending, setPending] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const requested = pending ?? Boolean(prospect.demoRequested);
  const toggle = useCallback(async () => {
    // Stays focusable while saving, so it ignores clicks instead of disabling.
    if (pending !== null) {
      return;
    }
    const next = !requested;
    setPending(next);
    setFailed(false);
    try {
      await save({
        authToken: token,
        demoRequested: next,
        prospectId: prospect._id,
      });
    } catch {
      setFailed(true);
    } finally {
      setPending(null);
    }
  }, [pending, prospect._id, requested, save, token]);

  let label = "Request demo";
  if (failed) {
    label = "Couldn’t save · Retry";
  } else if (requested) {
    label = "Demo requested";
  }
  return (
    <button
      aria-busy={pending === null ? undefined : true}
      aria-describedby={describedBy}
      aria-pressed={requested}
      className="badge badge-sm demo-request raised press"
      data-tone={failed ? "cancelled" : undefined}
      onClick={toggle}
      type="button"
    >
      {requested && !failed ? (
        <span aria-hidden="true" className="demo-dot" />
      ) : null}
      {label}
    </button>
  );
}
