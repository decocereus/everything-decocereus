import { FIRM_SLUGS } from "@/app/(dispatch)/firms.ts";
import {
  DISPATCH_EVENTS,
  isTouch,
  oneOf,
  PLACEMENTS,
  TRACKED_SLUGS,
  TRIGGERS,
} from "@/lib/outreach.ts";
import {
  detectLikelyBot,
  forwardToConvex,
  text,
} from "@/lib/outreach-server.ts";

export async function POST(request: Request) {
  const body: Record<string, unknown> | null = await request
    .json()
    .catch(() => null);
  const eventType = oneOf(DISPATCH_EVENTS, body?.eventType);
  if (
    !(
      body &&
      eventType &&
      typeof body.firmSlug === "string" &&
      // A prototype page reports its own firm. The root page may report any firm we wrote to.
      (body.path === "/" ? TRACKED_SLUGS : FIRM_SLUGS).has(body.firmSlug) &&
      isTouch(body.touch)
    )
  ) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const userAgent = request.headers.get("user-agent") ?? "";
  let city: string | undefined;
  try {
    city = decodeURIComponent(request.headers.get("x-vercel-ip-city") ?? "");
  } catch {
    city = undefined;
  }
  await forwardToConvex({
    city: city || undefined,
    country: request.headers.get("x-vercel-ip-country") ?? undefined,
    eventType,
    firmSlug: body.firmSlug,
    isLikelyBot: detectLikelyBot(userAgent),
    isTest: body.isTest === true,
    occurredAt: Date.now(),
    path: text(body.path, 200),
    placement: oneOf(PLACEMENTS, body.placement),
    referrer: text(body.referrer, 500),
    region: request.headers.get("x-vercel-ip-country-region") ?? undefined,
    sessionId: text(body.sessionId, 128),
    touch: body.touch,
    trigger: oneOf(TRIGGERS, body.trigger),
    userAgent: userAgent.slice(0, 500),
  }).catch((error: unknown) => console.error("Outreach event relay", error));
  return Response.json({ ok: true }, { status: 202 });
}
