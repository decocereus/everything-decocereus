import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { statSync } from "node:fs";
import test from "node:test";
import {
  clarion,
  diablo,
  FIRM_SLUGS,
  guimarin,
  jordan,
  princeton,
  rock,
  rocket,
  silverstate,
  stewart,
} from "../src/app/(dispatch)/firms.ts";
import {
  buildBookingUrl,
  isFirmSlug,
  sanitizeTouch,
  TRACKED_SLUGS,
} from "../src/lib/outreach.ts";
import {
  detectLikelyBot,
  parseCalBooking,
  verifyCalSignature,
} from "../src/lib/outreach-server.ts";
import { SITE } from "../src/lib/site.ts";

test("firm slugs match their routes and pass validation", () => {
  const firms = [
    diablo,
    princeton,
    jordan,
    guimarin,
    rock,
    rocket,
    stewart,
    silverstate,
    clarion,
  ];
  assert.deepEqual(
    firms.map((firm) => firm.slug),
    [
      "diablo-plumbing",
      "princeton-air-conditioning",
      "jordan-air-heat-plumbing",
      "w-b-guimarin-and-co",
      "rock-plumbing-heating-and-air",
      "rocket-cooling",
      "stewart-plumbing",
      "silver-state-hvac",
      "clarion-home-services",
    ]
  );
  for (const firm of firms) {
    assert.ok(isFirmSlug(firm.slug));
    const page = new URL(
      `../src/app/(dispatch)/${firm.slug}/page.tsx`,
      import.meta.url
    );
    assert.ok(statSync(page).size > 0);
  }
  assert.deepEqual(
    [...FIRM_SLUGS],
    firms.map((firm) => firm.slug)
  );
  assert.equal(FIRM_SLUGS.has("not-a-real-firm"), false);
  assert.equal(isFirmSlug("Diablo"), false);
  assert.equal(isFirmSlug("a".repeat(81)), false);
});

test("root-page tracking accepts prototype and no-demo firms only", () => {
  for (const slug of FIRM_SLUGS) {
    assert.ok(TRACKED_SLUGS.has(slug), slug);
  }
  const noDemo = [...TRACKED_SLUGS].filter((slug) => !FIRM_SLUGS.has(slug));
  assert.deepEqual(noDemo, [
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
  for (const slug of TRACKED_SLUGS) {
    assert.ok(isFirmSlug(slug), slug);
  }
  assert.equal(TRACKED_SLUGS.has("random-plumber"), false);
});

test("touch keeps safe ids and falls back to direct", () => {
  assert.equal(sanitizeTouch("e1"), "e1");
  assert.equal(sanitizeTouch("li_dm-2"), "li_dm-2");
  assert.equal(sanitizeTouch(null), "direct");
  assert.equal(sanitizeTouch(""), "direct");
  assert.equal(sanitizeTouch("a b"), "direct");
  assert.equal(sanitizeTouch("<script>"), "direct");
  assert.equal(sanitizeTouch("x".repeat(33)), "direct");
});

test("booking url carries firm, touch and session as Cal.com metadata", () => {
  const url = new URL(
    buildBookingUrl(SITE.dispatchBookingUrl, {
      firmSlug: "diablo-plumbing",
      sessionId: "0190-abc",
      touch: "e2",
    })
  );
  assert.equal(url.origin + url.pathname, "https://cal.com/decocereus/intro");
  assert.equal(url.searchParams.get("metadata[firm]"), "diablo-plumbing");
  assert.equal(url.searchParams.get("metadata[touch]"), "e2");
  assert.equal(url.searchParams.get("metadata[ph_id]"), "0190-abc");
  const anonymous = new URL(
    buildBookingUrl(SITE.dispatchBookingUrl, {
      firmSlug: "jordan-air-heat-plumbing",
      touch: "direct",
    })
  );
  assert.equal(anonymous.searchParams.has("metadata[ph_id]"), false);
  assert.equal(anonymous.searchParams.has("metadata[test]"), false);
  const testRun = new URL(
    buildBookingUrl(SITE.dispatchBookingUrl, {
      firmSlug: "diablo-plumbing",
      isTest: true,
      touch: "e1",
    })
  );
  assert.equal(testRun.searchParams.get("metadata[test]"), "1");
});

test("bot detection flags scanners and unfurlers, not browsers", () => {
  const bots = [
    "",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0.0.0 Safari/537.36",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Proofpoint URL Defense",
    "Barracuda Sentinel (EE)",
    "Mimecast-Url-Protect",
    "Microsoft Office SafeLinks",
    "curl/8.4.0",
    "Wget/1.21.4",
    "python-requests/2.31.0",
    "Go-http-client/1.1",
  ];
  for (const userAgent of bots) {
    assert.equal(detectLikelyBot(userAgent), true, userAgent);
  }
  const people = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0",
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
  ];
  for (const userAgent of people) {
    assert.equal(detectLikelyBot(userAgent), false, userAgent);
  }
});

test("Cal.com signatures verify only with the right secret and body", () => {
  const body = JSON.stringify({ triggerEvent: "BOOKING_CREATED" });
  const sign = (secret, raw = body) =>
    createHmac("sha256", secret).update(raw).digest("hex");
  assert.equal(verifyCalSignature(body, sign("s3cret"), "s3cret"), true);
  assert.equal(
    verifyCalSignature(body, sign("s3cret").toUpperCase(), "s3cret"),
    true
  );
  assert.equal(verifyCalSignature(body, sign("other"), "s3cret"), false);
  assert.equal(verifyCalSignature(`${body} `, sign("s3cret"), "s3cret"), false);
  assert.equal(verifyCalSignature(body, "", "s3cret"), false);
  assert.equal(verifyCalSignature(body, "abc", "s3cret"), false);
});

test("Cal.com bookings map to funnel events and ignore the rest", () => {
  const booking = parseCalBooking({
    payload: {
      attendees: [{ email: "owner@example.com", name: "Pat" }],
      metadata: { firm: "diablo-plumbing", ph_id: "0190-abc", touch: "e2" },
      startTime: "2027-01-05T17:00:00Z",
      uid: "bk_1",
    },
    triggerEvent: "BOOKING_CREATED",
  });
  assert.deepEqual(booking, {
    attendeeEmail: "owner@example.com",
    attendeeName: "Pat",
    attendeeTimeZone: undefined,
    bookingEndTime: undefined,
    bookingNotes: undefined,
    bookingStartTime: "2027-01-05T17:00:00Z",
    bookingTitle: undefined,
    bookingUid: "bk_1",
    eventType: "booking_completed",
    firmSlug: "diablo-plumbing",
    isTest: false,
    meetingUrl: undefined,
    phId: "0190-abc",
    rescheduleUid: undefined,
    touch: "e2",
  });
  const testBooking = parseCalBooking({
    payload: {
      metadata: { firm: "diablo-plumbing", test: "1", touch: "e1" },
      uid: "bk_3",
    },
    triggerEvent: "BOOKING_CREATED",
  });
  assert.equal(testBooking?.isTest, true);
  const cancelled = parseCalBooking({
    payload: { metadata: { firm: "../admin", touch: "a b" }, uid: "bk_2" },
    triggerEvent: "BOOKING_CANCELLED",
  });
  assert.equal(cancelled?.eventType, "booking_cancelled");
  assert.equal(cancelled?.firmSlug, "unknown");
  assert.equal(cancelled?.touch, "direct");
  assert.equal(cancelled?.phId, undefined);
  assert.equal(parseCalBooking({ triggerEvent: "PING" }), null);
  assert.equal(parseCalBooking({ triggerEvent: "toString" }), null);
  assert.equal(parseCalBooking(null), null);
});

test("Cal.com reschedules carry the prior uid and the call details", () => {
  const booking = parseCalBooking({
    payload: {
      additionalNotes: "We miss calls after 5pm.",
      attendees: [
        {
          email: "owner@example.com",
          name: "Pat",
          timeZone: "America/Los_Angeles",
        },
      ],
      endTime: "2027-01-06T17:30:00Z",
      metadata: {
        firm: "diablo-plumbing",
        touch: "e1",
        videoCallUrl: "https://app.cal.com/video/abc",
      },
      rescheduleReason: "Out on a job",
      rescheduleUid: "bk_1",
      responses: {
        email: { label: "Email", value: "owner@example.com" },
        empty: { label: "Empty", value: "" },
        name: { label: "Name", value: "Pat" },
        notes: { label: "Notes", value: "We miss calls after 5pm." },
        "task-question": {
          label: "Which task takes up too much of your time?",
          value: "Dispatching after-hours calls",
        },
        tools: { label: "Tools", value: ["ServiceTitan", "Excel"] },
      },
      startTime: "2027-01-06T17:00:00Z",
      title: "Intro between Amartya and Pat",
      uid: "bk_2",
    },
    triggerEvent: "BOOKING_RESCHEDULED",
  });
  assert.equal(booking?.eventType, "booking_rescheduled");
  assert.equal(booking?.bookingUid, "bk_2");
  assert.equal(booking?.rescheduleUid, "bk_1");
  assert.equal(booking?.bookingEndTime, "2027-01-06T17:30:00Z");
  assert.equal(booking?.bookingTitle, "Intro between Amartya and Pat");
  assert.equal(booking?.attendeeTimeZone, "America/Los_Angeles");
  assert.equal(booking?.meetingUrl, "https://app.cal.com/video/abc");
  assert.equal(
    booking?.bookingNotes,
    [
      "We miss calls after 5pm.",
      "Which task takes up too much of your time?: Dispatching after-hours calls",
      "Tools: ServiceTitan, Excel",
      "Reschedule reason: Out on a job",
    ].join("\n")
  );

  const fromResponses = parseCalBooking({
    payload: {
      cancellationReason: "Hired someone",
      location: "https://meet.google.com/xyz",
      metadata: { videoCallUrl: "javascript:alert(1)" },
      responses: { notes: { label: "Notes", value: "Call my cell" } },
      uid: "bk_3",
    },
    triggerEvent: "BOOKING_CANCELLED",
  });
  assert.equal(fromResponses?.meetingUrl, "https://meet.google.com/xyz");
  assert.equal(
    fromResponses?.bookingNotes,
    "Call my cell\nCancellation reason: Hired someone"
  );

  const phoneCall = parseCalBooking({
    payload: {
      additionalNotes: "x".repeat(5000),
      location: "+1 555 0100",
      uid: "bk_4",
    },
    triggerEvent: "BOOKING_CREATED",
  });
  assert.equal(phoneCall?.meetingUrl, undefined);
  assert.equal(phoneCall?.bookingNotes?.length, 2000);
});
