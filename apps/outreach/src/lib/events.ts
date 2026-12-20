import type {
  OutreachEvent,
  OutreachStatus,
  Progress,
  Stage,
} from "./funnel.ts";

export type EventKind =
  | "viewed"
  | "engaged"
  | "clicked"
  | "booked"
  | "rescheduled"
  | "cancelled";

export function eventKind(event: Pick<OutreachEvent, "eventType">): EventKind {
  switch (event.eventType) {
    case "prototype_viewed":
      return "viewed";
    case "prototype_engaged":
      return "engaged";
    case "booking_cta_clicked":
      return "clicked";
    case "booking_rescheduled":
      return "rescheduled";
    case "booking_cancelled":
      return "cancelled";
    default:
      return "booked";
  }
}

// The icon and tint an event borrows from the funnel stage it proves.
export function kindStage(kind: EventKind): Stage | "cancelled" {
  if (kind === "rescheduled") {
    return "booked";
  }
  return kind;
}

export function ctaLabel(placement: OutreachEvent["placement"]): string {
  return placement ? `Clicked ${placement} CTA` : "Clicked booking CTA";
}

// A demo play and time on page are different evidence; never call one the other.
export function eventVerb(
  event: Pick<OutreachEvent, "eventType" | "placement" | "trigger">
): string {
  switch (event.eventType) {
    case "prototype_viewed":
      return "Viewed prototype";
    case "prototype_engaged":
      return event.trigger === "demo_play"
        ? "Played demo"
        : "Spent time on page";
    case "booking_cta_clicked":
      return ctaLabel(event.placement);
    case "booking_completed":
      return "Booked a call";
    case "booking_rescheduled":
      return "Rescheduled a call";
    case "booking_cancelled":
      return "Cancelled a call";
    default:
      return "Event";
  }
}

export const KNOWN_TOUCHES = new Set(["e1", "e2", "li"]);

function viewsLabel(views: number) {
  return views === 1 ? "1 view" : `${views} views`;
}

// The strongest thing a firm did, then the next strongest and the touch for context.
export function journey(
  progress: Progress | undefined,
  outreachStatus: OutreachStatus
): { action: string; context: string } {
  const touch =
    progress?.lastTouch && KNOWN_TOUCHES.has(progress.lastTouch)
      ? progress.lastTouch
      : undefined;
  const steps: string[] = [];
  if (progress?.booked) {
    steps.push("Booked a call");
  }
  if (progress?.clicked) {
    steps.push(ctaLabel(progress.clickPlacement));
  }
  if (progress?.demoPlayed) {
    steps.push("Played demo");
  } else if (progress?.engaged) {
    steps.push("Spent time on page");
  }
  if (progress?.viewed) {
    steps.push(
      steps.length === 0 ? "Viewed prototype" : viewsLabel(progress.views)
    );
  }
  if (steps.length === 0) {
    return outreachStatus === "sent"
      ? { action: "Sent", context: "No visits yet" }
      : { action: "Draft", context: "Not sent yet" };
  }
  const [action, ...rest] = steps;
  if (steps.length === 1 && progress?.viewed) {
    rest.push(viewsLabel(progress.views));
  }
  return {
    action,
    context: [rest[0], touch].filter(Boolean).join(" · "),
  };
}

export function placeLabel(place: {
  city?: string;
  country?: string;
  region?: string;
}): string {
  return [place.city, place.country].filter(Boolean).join(", ");
}
