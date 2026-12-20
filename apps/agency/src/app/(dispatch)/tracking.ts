import posthog from "posthog-js";
import {
  buildBookingUrl,
  type DispatchEvent,
  type Placement,
  sanitizeTouch,
  type Trigger,
} from "@/lib/outreach.ts";
import { SITE } from "@/lib/site.ts";

interface Visit {
  engaged: boolean;
  isTest: boolean;
  suppressed: boolean;
  touch: string;
  viewed: boolean;
}

const visits = new Map<string, Visit>();
let tabId: string | undefined;

// instrumentation-client.ts turns ?internal=1 into this mark on every page.
// Storage can throw in locked-down browsers. Then the visit simply counts.
function internalBrowser() {
  try {
    return window.localStorage.getItem("dc_internal") === "1";
  } catch {
    return false;
  }
}

// Outreach links carry ?s=<touch>. Read it once, then clean the address so a forwarded link starts fresh.
// An internal browser and ?preview=1 mute the visit. ?test=1 records it as a test.
export function visitFor(firmSlug: string): Visit {
  const known = visits.get(firmSlug);
  if (known) {
    return known;
  }
  const url = new URL(window.location.href);
  const params = url.searchParams;
  const isTest = params.get("test") === "1";
  const visit: Visit = {
    engaged: false,
    isTest,
    suppressed: !isTest && (params.get("preview") === "1" || internalBrowser()),
    touch: sanitizeTouch(params.get("s")),
    viewed: false,
  };
  visits.set(firmSlug, visit);
  const before = url.search;
  for (const name of ["s", "test", "preview"]) {
    params.delete(name);
  }
  if (url.search !== before) {
    window.history.replaceState(null, "", url);
  }
  return visit;
}

function sessionId() {
  if (posthog.__loaded) {
    return posthog.get_distinct_id();
  }
  tabId ??= crypto.randomUUID();
  return tabId;
}

export function bookingHref(
  firmSlug: string,
  baseUrl: string = SITE.dispatchBookingUrl
) {
  const { isTest, touch } = visitFor(firmSlug);
  return buildBookingUrl(baseUrl, {
    firmSlug,
    isTest,
    sessionId: sessionId(),
    touch,
  });
}

function relay(body: string) {
  const blob = new Blob([body], { type: "application/json" });
  if (navigator.sendBeacon?.("/api/outreach/event", blob)) {
    return;
  }
  fetch("/api/outreach/event", {
    body,
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    method: "POST",
  }).catch(() => undefined);
}

export function trackDispatchEvent({
  eventType,
  firmSlug,
  placement,
  trigger,
}: {
  eventType: DispatchEvent;
  firmSlug: string;
  placement?: Placement;
  trigger?: Trigger;
}) {
  const { isTest, suppressed, touch } = visitFor(firmSlug);
  if (suppressed) {
    return;
  }
  const id = sessionId();
  if (posthog.__loaded) {
    posthog.capture(
      eventType,
      { firm: firmSlug, is_test: isTest, placement, touch, trigger },
      { transport: "sendBeacon" }
    );
  }
  relay(
    JSON.stringify({
      eventType,
      firmSlug,
      isTest,
      path: window.location.pathname,
      placement,
      referrer: document.referrer || undefined,
      sessionId: id,
      touch,
      trigger,
    })
  );
}

export function trackView(firmSlug: string) {
  const visit = visitFor(firmSlug);
  if (!visit.viewed) {
    visit.viewed = true;
    trackDispatchEvent({ eventType: "prototype_viewed", firmSlug });
  }
}

export function trackEngaged(firmSlug: string, trigger: Trigger) {
  const visit = visitFor(firmSlug);
  if (!visit.engaged) {
    visit.engaged = true;
    trackDispatchEvent({ eventType: "prototype_engaged", firmSlug, trigger });
  }
}

export function isEngaged(firmSlug: string) {
  return visitFor(firmSlug).engaged;
}
