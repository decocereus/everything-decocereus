"use client";

import { useEffect, useState } from "react";
import { DispatchTracker } from "@/app/(dispatch)/dispatch-tracker.tsx";
import { bookingHref, trackDispatchEvent } from "@/app/(dispatch)/tracking.ts";
import { TRACKED_SLUGS } from "@/lib/outreach.ts";
import { SITE } from "@/lib/site.ts";

// The hero button counts as "demo", the same as the button on a prototype's opening scene.
function placementOf(link: Element) {
  if (link.closest("header")) {
    return "header";
  }
  return link.closest(".cafe") ? "demo" : "footer";
}

// Outreach to firms without a demo links to /?f=<slug>&s=<touch>. This gives those visits the same
// funnel as a prototype page: a view, an engaged visit and attributed booking links.
// Without a known ?f= it renders nothing and leaves the page alone.
export function RootOutreachTracker() {
  const [firmSlug, setFirmSlug] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.pathname !== "/") {
      return;
    }
    const url = new URL(window.location.href);
    const slug = url.searchParams.get("f");
    if (slug === null) {
      return;
    }
    url.searchParams.delete("f");
    window.history.replaceState(window.history.state, "", url);
    if (TRACKED_SLUGS.has(slug)) {
      setFirmSlug(slug);
    }
  }, []);

  useEffect(() => {
    if (!firmSlug) {
      return;
    }
    const href = bookingHref(firmSlug, SITE.bookingUrl);
    for (const link of document.querySelectorAll<HTMLAnchorElement>("a.book")) {
      link.href = href;
    }
    const click = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a.book")
          : null;
      if (!link) {
        return;
      }
      link.href = href;
      trackDispatchEvent({
        eventType: "booking_cta_clicked",
        firmSlug,
        placement: placementOf(link),
      });
    };
    const listeners = new AbortController();
    for (const type of ["click", "auxclick"] as const) {
      document.addEventListener(type, click, {
        capture: true,
        signal: listeners.signal,
      });
    }
    return () => listeners.abort();
  }, [firmSlug]);

  return firmSlug ? <DispatchTracker firmSlug={firmSlug} /> : null;
}
