"use client";

import { useCallback, useEffect, useState } from "react";
import { BookLink } from "@/components/brand.tsx";
import type { Placement } from "@/lib/outreach.ts";
import { SITE } from "@/lib/site.ts";
import { bookingHref, trackDispatchEvent } from "./tracking.ts";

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
  return <BookLink dispatch href={href} onClick={click} />;
}
