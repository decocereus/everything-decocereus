// Shared by the dispatch pages and the outreach API routes. Keep it free of Node and browser APIs.

export const DISPATCH_EVENTS = [
  "prototype_viewed",
  "prototype_engaged",
  "booking_cta_clicked",
] as const;
export type DispatchEvent = (typeof DISPATCH_EVENTS)[number];

export const PLACEMENTS = ["header", "demo", "footer"] as const;
export type Placement = (typeof PLACEMENTS)[number];

export const TRIGGERS = ["demo_play", "dwell"] as const;
export type Trigger = (typeof TRIGGERS)[number];

// Firms an outreach link may name. Prototype pages use their own slug. The root page reads ?f=<slug>
// for firms we wrote to without a demo. Anything else is ignored, so a stranger can't invent a prospect.
export const TRACKED_SLUGS: ReadonlySet<string> = new Set([
  "diablo-plumbing",
  "princeton-air-conditioning",
  "jordan-air-heat-plumbing",
  "w-b-guimarin-and-co",
  "rock-plumbing-heating-and-air",
  "rocket-cooling",
  "stewart-plumbing",
  "silver-state-hvac",
  "clarion-home-services",
  "ward-plumbing-heating-and-air",
  "sierra-pacific-home-and-comfort",
  "affordable-heating-and-air",
  "bakersfield-plumbing-company",
  "hander-plumbing-and-heating",
  "dan-wood-company",
  "willis-mechanical",
  "force-hvac-r",
  "maxair-mechanical",
  "benedict-sales-and-service",
  "kodiak-roofing",
  "brady-services",
  "divcon-controls",
  "gem-plumbing-and-heating",
  "setpoint-systems",
  "total-mechanical",
  "century-mechanical",
  "sagamore-plumbing",
  "kc-petroleum",
  "jf-ahern",
  "goosetown-communications",
  "cogent-inc",
  "all-air-services",
  "parobek-plumbing",
]);

const TOUCH = /^[a-zA-Z0-9_-]{1,32}$/;
const FIRM_SLUG = /^[a-z0-9-]{1,80}$/;

export function isTouch(value: unknown): value is string {
  return typeof value === "string" && TOUCH.test(value);
}

export function sanitizeTouch(value: unknown): string {
  return isTouch(value) ? value : "direct";
}

export function isFirmSlug(value: unknown): value is string {
  return typeof value === "string" && FIRM_SLUG.test(value);
}

export function oneOf<T extends string>(
  values: readonly T[],
  value: unknown
): T | undefined {
  return values.find((item) => item === value);
}

// Cal.com copies metadata[...] query params onto the booking, so the webhook can name the firm and touch.
export function buildBookingUrl(
  baseUrl: string,
  {
    firmSlug,
    isTest,
    touch,
    sessionId,
  }: { firmSlug: string; isTest?: boolean; touch: string; sessionId?: string }
): string {
  const url = new URL(baseUrl);
  url.searchParams.set("metadata[firm]", firmSlug);
  url.searchParams.set("metadata[touch]", touch);
  if (sessionId) {
    url.searchParams.set("metadata[ph_id]", sessionId);
  }
  if (isTest) {
    url.searchParams.set("metadata[test]", "1");
  }
  return url.toString();
}
