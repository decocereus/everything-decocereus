"use client";

import { useCallback, useEffect, useState } from "react";
import { BookLink } from "@/components/brand.tsx";
import type { Placement } from "@/lib/outreach.ts";
import { SITE } from "@/lib/site.ts";
import { bookingHref, trackDispatchEvent } from "./tracking.ts";

const labels: Record<Placement, string> = {
  demo: "Book 15 min",
  footer: "Book 15 min with Amartya",
  header: "Book 15 min",
};

// Tags the Cal.com booking with the firm, touch and session, so the webhook can close the funnel.
export function DispatchBookLink({
  firmSlug,
  placement,
}: {
  firmSlug: string;
  placement: Placement;
}) {
  const [href, setHref] = useState<string>(SITE.dispatchBookingUrl);
  useEffect(() => setHref(bookingHref(firmSlug)), [firmSlug]);
  const click = useCallback(
    () =>
      trackDispatchEvent({
        eventType: "booking_cta_clicked",
        firmSlug,
        placement,
      }),
    [firmSlug, placement]
  );
  return (
    <BookLink dispatch href={href} label={labels[placement]} onClick={click} />
  );
}
