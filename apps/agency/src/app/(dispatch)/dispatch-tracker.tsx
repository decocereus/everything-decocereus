"use client";

import { useEffect } from "react";
import { isEngaged, trackEngaged, trackView, visitFor } from "./tracking.ts";

const DWELL_MS = 5000;

// Records the view, then counts the visit as engaged once someone has looked for 5 visible seconds and touched the page.
export function DispatchTracker({ firmSlug }: { firmSlug: string }) {
  useEffect(() => {
    trackView(firmSlug);
    if (visitFor(firmSlug).suppressed || isEngaged(firmSlug)) {
      return;
    }
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    let visibleFor = 0;
    let since =
      document.visibilityState === "visible" ? performance.now() : null;
    let interacted = false;
    const check = () => {
      if (isEngaged(firmSlug)) {
        stop();
        return;
      }
      const visible =
        visibleFor + (since === null ? 0 : performance.now() - since);
      if (interacted && visible >= DWELL_MS) {
        trackEngaged(firmSlug, "dwell");
        stop();
      }
    };
    const timer = window.setInterval(check, 1000);
    function stop() {
      window.clearInterval(timer);
      listeners.abort();
    }
    const interact = () => {
      interacted = true;
      check();
    };
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") {
          since = performance.now();
        } else if (since !== null) {
          visibleFor += performance.now() - since;
          since = null;
        }
      },
      options
    );
    for (const type of ["scroll", "pointerdown", "keydown"]) {
      window.addEventListener(type, interact, options);
    }
    return stop;
  }, [firmSlug]);
  return null;
}
