import {
  forwardToConvex,
  parseCalBooking,
  verifyCalSignature,
} from "@/lib/outreach-server.ts";

type Booking = NonNullable<ReturnType<typeof parseCalBooking>>;

// PostHog gets the funnel step without the attendee's name or email.
function captureInPostHog(booking: Booking) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) {
    return Promise.resolve();
  }
  const region = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us";
  const {
    bookingUid,
    bookingStartTime,
    eventType,
    firmSlug,
    isTest,
    phId,
    touch,
  } = booking;
  let distinctId = bookingUid || "cal-unknown";
  if (firmSlug !== "unknown") {
    distinctId = `firm:${firmSlug}`;
  }
  return fetch(`https://${region}.i.posthog.com/i/v0/e/`, {
    body: JSON.stringify({
      api_key: key,
      distinct_id: phId || distinctId,
      event: eventType,
      properties: {
        $process_person_profile: false,
        booking_uid: bookingUid,
        firm: firmSlug,
        is_test: isTest,
        source: "cal_webhook",
        start_time: bookingStartTime,
        touch,
      },
    }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
    signal: AbortSignal.timeout(5000),
  }).then((response) => {
    if (!response.ok) {
      throw new Error(`PostHog capture returned ${response.status}`);
    }
  });
}

export async function POST(request: Request) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json({ ok: false }, { status: 500 });
  }
  const rawBody = await request.text();
  const signature = request.headers.get("x-cal-signature-256");
  if (!(signature && verifyCalSignature(rawBody, signature, secret))) {
    return Response.json({ ok: false }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const booking = parseCalBooking(body);
  if (!booking) {
    return Response.json({ ignored: true, ok: true });
  }
  const { phId, ...rest } = booking;
  const results = await Promise.allSettled([
    captureInPostHog(booking),
    forwardToConvex({ ...rest, occurredAt: Date.now(), sessionId: phId }),
  ]);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Cal webhook sink", result.reason);
    }
  }
  return Response.json({ ok: true });
}
