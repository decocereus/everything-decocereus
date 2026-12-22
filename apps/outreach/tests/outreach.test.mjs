import assert from "node:assert/strict";
import test from "node:test";
import { verifyAuthToken } from "../convex/auth.ts";
import { parseIngest, titleFromSlug } from "../convex/ingest.ts";
import {
  isHttpUrl,
  mergeContacts,
  mergeProspect,
  newProspect,
  parseProspect,
  parseUpsert,
  patchProspect,
} from "../convex/prospects.ts";
import { passwordsMatch, signToken, verifyToken } from "../src/lib/auth.ts";
import {
  computeFunnel,
  defaultTouch,
  firmProgress,
  progressByFirm,
  progressMap,
  slugify,
  stageOf,
  trackedUrl,
  visibleEvents,
} from "../src/lib/funnel.ts";

const TOKEN_SHAPE = /^\d{13}\.[0-9a-f]{64}$/;

let id = 0;
function event(firmSlug, eventType, extra = {}) {
  id += 1;
  return {
    _id: `e${id}`,
    eventType,
    firmSlug,
    isLikelyBot: false,
    isTest: false,
    occurredAt: id * 1000,
    touch: "e1",
    ...extra,
  };
}

const prospects = [
  { firmSlug: "a", outreachStatus: "sent" },
  { firmSlug: "b", outreachStatus: "sent" },
  { firmSlug: "c", outreachStatus: "sent" },
  { firmSlug: "d", outreachStatus: "draft" },
];

function funnelFor(events, hide = true) {
  const cells = computeFunnel(
    prospects,
    progressByFirm(visibleEvents(events, hide))
  );
  return Object.fromEntries(cells.map((cell) => [cell.stage, cell]));
}

test("funnel counts distinct firms and divides by the previous set", () => {
  const funnel = funnelFor([
    event("a", "prototype_viewed"),
    event("a", "prototype_viewed", { touch: "e2" }),
    event("b", "prototype_viewed"),
    event("a", "prototype_engaged"),
    event("a", "booking_cta_clicked"),
  ]);
  assert.equal(funnel.sent.count, 3);
  assert.equal(funnel.sent.rate, "Base");
  assert.equal(funnel.viewed.count, 2);
  assert.equal(funnel.viewed.rate, "67%");
  assert.deepEqual(
    [funnel.viewed.numerator, funnel.viewed.denominator],
    [2, 3]
  );
  assert.equal(funnel.engaged.rate, "50%");
  assert.equal(funnel.clicked.rate, "100%");
  assert.equal(funnel.booked.count, 0);
  assert.equal(funnel.booked.rate, "0%");
});

test("an empty denominator shows a dash", () => {
  const funnel = funnelFor([]);
  assert.equal(funnel.viewed.rate, "0%");
  assert.equal(funnel.engaged.rate, "—");
  assert.equal(funnel.booked.rate, "—");
  assert.equal(funnel.viewed.count, 0);
  const nothingSent = computeFunnel(
    [{ firmSlug: "x", outreachStatus: "draft" }],
    new Map()
  );
  assert.equal(nothingSent[1].rate, "—");
});

test("rates use the intersection with the previous stage", () => {
  // The draft firm viewed without being sent: it counts as viewed but not toward Sent → Viewed.
  const funnel = funnelFor([
    event("d", "prototype_viewed"),
    event("a", "prototype_viewed"),
  ]);
  assert.equal(funnel.viewed.count, 2);
  assert.equal(funnel.viewed.numerator, 1);
  assert.equal(funnel.viewed.rate, "33%");
});

test("a booking without a click counts as booked and leaves the click pip empty", () => {
  const events = [
    event("b", "prototype_viewed"),
    event("b", "booking_completed", { bookingUid: "u1" }),
  ];
  const progress = progressByFirm(events).get("b");
  assert.equal(progress.clicked, false);
  assert.equal(progress.booked, true);
  const funnel = funnelFor(events);
  assert.equal(funnel.booked.count, 1);
  assert.equal(funnel.clicked.count, 0);
  assert.equal(funnel.booked.rate, "—");
  assert.equal(stageOf({ outreachStatus: "sent" }, progress), "booked");
});

test("bots and tests drop out when hidden and return when shown", () => {
  const events = [
    event("a", "prototype_viewed", { isLikelyBot: true }),
    event("b", "prototype_viewed", { isTest: true }),
  ];
  assert.equal(funnelFor(events, true).viewed.count, 0);
  assert.equal(funnelFor(events, false).viewed.count, 2);
});

test("stage is the furthest recorded step", () => {
  const viewed = event("a", "prototype_viewed", { city: "Austin" });
  const progress = progressByFirm([
    viewed,
    event("a", "booking_cta_clicked", { occurredAt: 1 }),
  ]).get("a");
  assert.equal(stageOf({ outreachStatus: "sent" }, progress), "clicked");
  assert.equal(stageOf({ outreachStatus: "sent" }, undefined), "sent");
  assert.equal(stageOf({ outreachStatus: "draft" }, undefined), "draft");
  // Last activity is the latest event by time, not by arrival order.
  assert.equal(progress.lastActivityAt, viewed.occurredAt);
  assert.equal(progress.lastLocation.city, "Austin");
});

test("firm progress covers the whole history, with and without bots and tests", () => {
  const history = [
    event("a", "prototype_viewed", { city: "Austin", country: "US" }),
    event("a", "booking_completed", { bookingUid: "u1" }),
    // Far more recent noise than any feed would show.
    ...Array.from({ length: 1200 }, () =>
      event("b", "prototype_viewed", { isLikelyBot: true })
    ),
    event("c", "prototype_engaged", { city: "Reno", isTest: true }),
  ];
  const { all, human } = firmProgress(history);

  const humanMap = progressMap(human);
  const a = humanMap.get("a");
  assert.equal(a.viewed, true);
  assert.equal(a.booked, true);
  assert.equal(a.lastActivityAt, history[1].occurredAt);
  assert.equal(humanMap.has("b"), false);
  assert.equal(humanMap.has("c"), false);

  const allMap = progressMap(all);
  assert.equal(allMap.get("b").viewed, true);
  assert.equal(allMap.get("c").engaged, true);
  assert.equal(allMap.get("c").lastLocation.city, "Reno");

  const hidden = Object.fromEntries(
    computeFunnel(prospects, humanMap).map((cell) => [cell.stage, cell])
  );
  assert.equal(hidden.viewed.count, 1);
  assert.equal(hidden.booked.count, 1);
  const shown = Object.fromEntries(
    computeFunnel(prospects, allMap).map((cell) => [cell.stage, cell])
  );
  assert.equal(shown.viewed.count, 2);
  assert.equal(shown.engaged.count, 1);
});

test("a cancellation withdraws the booking unless another one stands", () => {
  const cancelled = progressByFirm([
    event("a", "booking_cta_clicked"),
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_cancelled", { bookingUid: "u1" }),
  ]).get("a");
  assert.equal(cancelled.booked, false);
  assert.equal(stageOf({ outreachStatus: "sent" }, cancelled), "clicked");

  const rebooked = progressByFirm([
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_completed", { bookingUid: "u2" }),
    event("a", "booking_cancelled", { bookingUid: "u1" }),
  ]).get("a");
  assert.equal(rebooked.booked, true);

  const unknownCancel = progressByFirm([
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_cancelled", { bookingUid: "other" }),
  ]).get("a");
  assert.equal(unknownCancel.booked, true);
});

test("a reschedule keeps the firm booked under its new uid", () => {
  const moved = progressByFirm([
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_rescheduled", {
      bookingUid: "u2",
      rescheduleUid: "u1",
    }),
  ]).get("a");
  assert.equal(moved.booked, true);
  assert.equal(stageOf({ outreachStatus: "sent" }, moved), "booked");

  // The old uid is gone, so cancelling it changes nothing; cancelling the new one does.
  const stale = progressByFirm([
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_rescheduled", {
      bookingUid: "u2",
      rescheduleUid: "u1",
    }),
    event("a", "booking_cancelled", { bookingUid: "u1" }),
  ]).get("a");
  assert.equal(stale.booked, true);
  const cancelled = progressByFirm([
    event("a", "booking_completed", { bookingUid: "u1" }),
    event("a", "booking_rescheduled", {
      bookingUid: "u2",
      rescheduleUid: "u1",
    }),
    event("a", "booking_cancelled", { bookingUid: "u2" }),
  ]).get("a");
  assert.equal(cancelled.booked, false);

  // A reschedule whose original we never saw still counts as a booking.
  const orphan = progressByFirm([
    event("a", "booking_rescheduled", {
      bookingUid: "u3",
      rescheduleUid: "missing",
    }),
  ]).get("a");
  assert.equal(orphan.booked, true);
  assert.equal(
    funnelFor([event("a", "booking_rescheduled", { bookingUid: "u4" })]).booked
      .count,
    1
  );
});

test("session and Convex tokens verify, expire and resist tampering", async () => {
  const secret = "s".repeat(32);
  const now = 1_800_000_000_000;
  const token = signToken(secret, "convex", now + 60_000);
  assert.match(token, TOKEN_SHAPE);
  assert.equal(verifyToken(token, secret, "convex", now), true);
  assert.equal(await verifyAuthToken(token, secret, now), true);

  assert.equal(verifyToken(token, secret, "convex", now + 60_000), false);
  assert.equal(await verifyAuthToken(token, secret, now + 60_001), false);

  assert.equal(verifyToken(token, "wrong", "convex", now), false);
  assert.equal(await verifyAuthToken(token, "wrong", now), false);

  const [expires, signature] = token.split(".");
  const flipped = `${signature.slice(0, -1)}${signature.endsWith("0") ? "1" : "0"}`;
  assert.equal(
    verifyToken(`${expires}.${flipped}`, secret, "convex", now),
    false
  );
  const later = `${Number(expires) + 1000}.${signature}`;
  assert.equal(verifyToken(later, secret, "convex", now), false);
  assert.equal(await verifyAuthToken(later, secret, now), false);

  // A session cookie can't stand in for a Convex token, or the reverse.
  const session = signToken(secret, "session", now + 60_000);
  assert.equal(verifyToken(session, secret, "session", now), true);
  assert.equal(await verifyAuthToken(session, secret, now), false);
  assert.equal(verifyToken(token, secret, "session", now), false);

  assert.equal(verifyToken(undefined, secret, "session", now), false);
  assert.equal(verifyToken("garbage", secret, "session", now), false);
  assert.equal(verifyToken(token, undefined, "convex", now), false);
});

test("password check is exact and refuses an unset password", () => {
  assert.equal(passwordsMatch("open sesame", "open sesame"), true);
  assert.equal(passwordsMatch("open sesam", "open sesame"), false);
  assert.equal(passwordsMatch("a much longer guess entirely", "short"), false);
  assert.equal(passwordsMatch("", ""), false);
});

test("slugs and tracked links", () => {
  assert.equal(
    slugify("Jordan Air + Heat + Plumbing"),
    "jordan-air-heat-plumbing"
  );
  assert.equal(slugify("  Café & Sons, LLC "), "cafe-and-sons-llc");
  assert.equal(slugify("a".repeat(100)).length, 80);
  assert.equal(
    trackedUrl("diablo-plumbing", "e2"),
    "https://agents.decocereus.com/diablo-plumbing?s=e2"
  );
  assert.equal(defaultTouch("linkedin"), "li");
  assert.equal(defaultTouch("email"), "e1");
});

test("ingest accepts the agency contract and fills defaults", () => {
  const cal = parseIngest(
    {
      attendeeEmail: "owner@example.com",
      attendeeName: "Pat Owner",
      bookingStartTime: "2027-01-05T17:00:00Z",
      bookingUid: "abc",
      eventType: "booking_completed",
      firmSlug: "new-firm",
      occurredAt: 5,
      touch: "e1",
    },
    99
  );
  assert.equal(cal.isLikelyBot, false);
  assert.equal(cal.isTest, false);
  assert.equal(cal.occurredAt, 5);
  assert.equal(cal.attendeeName, "Pat Owner");

  const view = parseIngest(
    {
      eventType: "prototype_viewed",
      firmSlug: "a",
      isLikelyBot: true,
      placement: "nope",
    },
    99
  );
  assert.equal(view.touch, "direct");
  assert.equal(view.occurredAt, 99);
  assert.equal(view.isLikelyBot, true);
  assert.equal(view.placement, undefined);

  assert.equal(parseIngest({ eventType: "other", firmSlug: "a" }), null);
  assert.equal(
    parseIngest({ eventType: "prototype_viewed", firmSlug: "" }),
    null
  );
  assert.equal(
    parseIngest({
      eventType: "prototype_viewed",
      firmSlug: "a",
      isTest: "yes",
    }),
    null
  );
  assert.equal(parseIngest(null), null);

  const moved = parseIngest(
    {
      attendeeTimeZone: "America/New_York",
      bookingEndTime: "2027-01-06T17:30:00Z",
      bookingNotes: "Which task takes up too much of your time?: Dispatch",
      bookingTitle: "Intro call",
      bookingUid: "new",
      eventType: "booking_rescheduled",
      firmSlug: "unknown",
      meetingUrl: "https://app.cal.com/video/abc",
      rescheduleUid: "old",
    },
    99
  );
  assert.equal(moved.eventType, "booking_rescheduled");
  assert.equal(moved.rescheduleUid, "old");
  assert.equal(moved.bookingEndTime, "2027-01-06T17:30:00Z");
  assert.equal(moved.bookingTitle, "Intro call");
  assert.equal(moved.attendeeTimeZone, "America/New_York");
  assert.equal(moved.meetingUrl, "https://app.cal.com/video/abc");
  assert.equal(
    parseIngest({
      eventType: "booking_completed",
      firmSlug: "a",
      meetingUrl: "javascript:alert(1)",
    }).meetingUrl,
    undefined
  );
  assert.equal(
    parseIngest({
      bookingNotes: "n".repeat(3000),
      eventType: "booking_completed",
      firmSlug: "a",
    }).bookingNotes.length,
    2000
  );
  assert.equal(titleFromSlug("acme-hvac-co"), "Acme Hvac Co");
});

test("lead and skipped firms sit outside the Sent base but keep real engagement", () => {
  const statuses = [
    { firmSlug: "sent", outreachStatus: "sent" },
    { firmSlug: "lead", outreachStatus: "lead" },
    { firmSlug: "skip", outreachStatus: "skipped" },
  ];
  const progress = progressByFirm([
    event("lead", "prototype_viewed"),
    event("skip", "booking_completed", { bookingUid: "s1" }),
  ]);
  const cells = Object.fromEntries(
    computeFunnel(statuses, progress).map((cell) => [cell.stage, cell])
  );
  assert.equal(cells.sent.count, 1);
  assert.deepEqual([...cells.sent.firms], ["sent"]);
  assert.equal(cells.viewed.count, 1);
  assert.equal(cells.viewed.numerator, 0);
  assert.equal(cells.booked.count, 1);

  assert.equal(stageOf({ outreachStatus: "lead" }, undefined), "draft");
  assert.equal(stageOf({ outreachStatus: "skipped" }, undefined), "draft");
  assert.equal(
    stageOf({ outreachStatus: "skipped" }, progress.get("skip")),
    "booked"
  );
  assert.equal(
    stageOf({ outreachStatus: "lead" }, progress.get("lead")),
    "viewed"
  );
});

test("agent input takes only http(s) links", () => {
  assert.equal(isHttpUrl("https://acme.com"), true);
  assert.equal(isHttpUrl("http://acme.com/jobs/1"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("data:text/html,hi"), false);
  assert.equal(isHttpUrl("acme.com"), false);
  for (const key of ["companyWebsite", "linkedinUrl", "jobPostUrl"]) {
    const bad = parseProspect({ firmSlug: "a", [key]: "javascript:alert(1)" });
    assert.equal(bad.ok, false);
    assert.match(bad.error, new RegExp(`^${key}:`));
    const good = parseProspect({ firmSlug: "a", [key]: " https://x.io/p " });
    assert.equal(good.value.input[key], "https://x.io/p");
  }
});

test("agent input validates slugs, types, lengths and unknown keys", () => {
  assert.equal(parseProspect({ firmSlug: "Bad Slug" }).ok, false);
  assert.equal(parseProspect({ firmSlug: "a".repeat(81) }).ok, false);
  assert.equal(parseProspect(null).ok, false);
  assert.equal(
    parseProspect({ emailSubjet: "typo", firmSlug: "a" }).error,
    "emailSubjet: unknown field"
  );
  assert.equal(
    parseProspect({ firmSlug: "a", outreachStatus: "won" }).ok,
    false
  );
  assert.equal(
    parseProspect({ firmSlug: "a", prototypeLive: "yes" }).ok,
    false
  );
  assert.equal(
    parseProspect({ firmSlug: "a", sentAt: 1_700_000_000 }).ok,
    false
  );
  assert.equal(
    parseProspect({ emailSubject: "s".repeat(301), firmSlug: "a" }).ok,
    false
  );
  // Read-only fields from GET /api/prospects can be sent straight back.
  const roundTrip = parseProspect({
    _id: "x",
    firmSlug: "a",
    progress: {},
    stage: "draft",
  });
  assert.deepEqual(roundTrip.value.input, { firmSlug: "a" });

  // Upsert skips blanks; PATCH clears them, except fields a row can't lack.
  assert.deepEqual(
    parseProspect({ firmSlug: "a", owner: "", painPoint: null }).value,
    { clear: [], input: { firmSlug: "a" } }
  );
  assert.deepEqual(
    parseProspect(
      { firmSlug: "a", owner: "", sentAt: null },
      { clearable: true }
    ).value.clear,
    ["owner", "sentAt"]
  );
  assert.equal(
    parseProspect({ firmName: null, firmSlug: "a" }, { clearable: true }).ok,
    false
  );
});

test("upsert takes one prospect or a batch of up to 100", () => {
  const single = parseUpsert({ firmName: "Acme", firmSlug: "acme" });
  assert.deepEqual(single.value, {
    overwrite: false,
    prospects: [{ firmName: "Acme", firmSlug: "acme" }],
  });
  const batch = parseUpsert({
    overwrite: true,
    prospects: [{ firmSlug: "a" }, { firmSlug: "b" }],
  });
  assert.equal(batch.value.overwrite, true);
  assert.equal(batch.value.prospects.length, 2);
  const bad = parseUpsert({
    prospects: [{ firmSlug: "a" }, { firmSlug: "b", linkedinUrl: "ftp://x" }],
  });
  assert.equal(bad.error, "prospects[1].linkedinUrl: must be an http(s) URL");
  assert.equal(
    parseUpsert({
      prospects: Array.from({ length: 101 }, (_, i) => ({ firmSlug: `f${i}` })),
    }).ok,
    false
  );
  assert.equal(parseUpsert({ firmSlug: "a", overwrite: "yes" }).ok, false);
});

const NOW = 1_800_000_000_000;

function row(extra = {}) {
  return {
    channel: "email",
    createdAt: 1,
    email: "",
    firmName: "Acme",
    firmSlug: "acme",
    notes: "",
    outreachStatus: "lead",
    owner: "",
    updatedAt: 1,
    ...extra,
  };
}

test("a new prospect starts as a lead, or a draft once its email is written", () => {
  const lead = newProspect({ firmName: "Acme", firmSlug: "acme" }, NOW);
  assert.equal(lead.outreachStatus, "lead");
  assert.equal(lead.source, "treg");
  assert.equal(lead.channel, "email");
  assert.equal(lead.sentAt, undefined);
  const draft = newProspect(
    { emailBody: "Hi", emailSubject: "Dispatch", firmName: "A", firmSlug: "a" },
    NOW
  );
  assert.equal(draft.outreachStatus, "draft");
  assert.equal(
    newProspect({ firmName: "A", firmSlug: "a", outreachStatus: "sent" }, NOW)
      .sentAt,
    NOW
  );
  assert.equal(
    newProspect(
      { firmName: "A", firmSlug: "a", outreachStatus: "sent", sentAt: 5e12 },
      NOW
    ).sentAt,
    5e12
  );
});

test("upsert fills blanks and never undoes what a human did", () => {
  const sent = row({
    outreachStatus: "sent",
    owner: "Pat",
    prepNotes: "Hand-written notes",
    repliedAt: 3e12,
    sentAt: 2e12,
  });
  const patch = mergeProspect(
    sent,
    {
      email: "pat@acme.com",
      firmSlug: "acme",
      outreachStatus: "draft",
      owner: "Patricia",
      prepNotes: "Agent notes",
      repliedAt: 4e12,
      sentAt: 9e12,
    },
    false,
    NOW
  );
  assert.deepEqual(patch, { email: "pat@acme.com" });

  const skipped = row({ outreachStatus: "skipped" });
  assert.deepEqual(
    mergeProspect(
      skipped,
      { firmSlug: "acme", outreachStatus: "lead" },
      false,
      NOW
    ),
    {}
  );
  assert.deepEqual(
    mergeProspect(sent, { firmName: "Acme", firmSlug: "acme" }, false, NOW),
    {}
  );
});

test("upsert moves status forward only, and a written email makes a lead a draft", () => {
  assert.deepEqual(
    mergeProspect(
      row(),
      { emailBody: "Hi", emailSubject: "Dispatch", firmSlug: "acme" },
      false,
      NOW
    ),
    { emailBody: "Hi", emailSubject: "Dispatch", outreachStatus: "draft" }
  );
  assert.deepEqual(
    mergeProspect(
      row({ outreachStatus: "draft" }),
      { firmSlug: "acme", outreachStatus: "sent" },
      false,
      NOW
    ),
    { outreachStatus: "sent", sentAt: NOW }
  );
  assert.deepEqual(
    mergeProspect(
      row({ outreachStatus: "sent", sentAt: 2e12 }),
      { firmSlug: "acme", outreachStatus: "skipped" },
      false,
      NOW
    ),
    { outreachStatus: "skipped" }
  );
  // A sent row with drafts filled in later stays sent.
  assert.deepEqual(
    mergeProspect(
      row({ outreachStatus: "sent", sentAt: 2e12 }),
      { emailBody: "Hi", emailSubject: "S", firmSlug: "acme" },
      true,
      NOW
    ),
    { emailBody: "Hi", emailSubject: "S" }
  );
});

test("overwrite writes every given field but keeps sentAt unless given", () => {
  const sent = row({ outreachStatus: "sent", owner: "Pat", sentAt: 2e12 });
  assert.deepEqual(
    mergeProspect(
      sent,
      { firmSlug: "acme", outreachStatus: "draft", owner: "Patricia" },
      true,
      NOW
    ),
    { outreachStatus: "draft", owner: "Patricia" }
  );
  assert.deepEqual(
    mergeProspect(sent, { firmSlug: "acme", sentAt: 3e12 }, true, NOW),
    { sentAt: 3e12 }
  );
});

test("PATCH writes what it is given and clears what it is told to", () => {
  const draft = row({ outreachStatus: "draft", owner: "Pat", painPoint: "x" });
  assert.deepEqual(
    patchProspect(
      draft,
      { firmSlug: "acme", outreachStatus: "sent" },
      ["owner", "painPoint"],
      NOW
    ),
    { outreachStatus: "sent", owner: "", painPoint: undefined, sentAt: NOW }
  );
  assert.deepEqual(
    patchProspect(
      row({ outreachStatus: "sent", sentAt: 2e12 }),
      { firmSlug: "acme", outreachStatus: "sent" },
      [],
      NOW
    ),
    { outreachStatus: "sent" }
  );
  assert.deepEqual(
    patchProspect(
      draft,
      { firmSlug: "acme", outreachStatus: "sent", sentAt: 2e12 },
      [],
      NOW
    ),
    { outreachStatus: "sent", sentAt: 2e12 }
  );
});

test("agents can flag a demo request, and a live demo clears it", () => {
  assert.equal(
    parseProspect({ demoRequested: "yes", firmSlug: "a" }).error,
    "demoRequested: must be a boolean"
  );
  assert.deepEqual(
    parseProspect({ demoRequested: null, firmSlug: "a" }, { clearable: true })
      .value.clear,
    ["demoRequested"]
  );
  assert.equal(
    newProspect({ demoRequested: true, firmName: "A", firmSlug: "a" }, NOW)
      .demoRequested,
    true
  );
  assert.equal(
    newProspect(
      {
        demoRequested: true,
        firmName: "A",
        firmSlug: "a",
        prototypeLive: true,
      },
      NOW
    ).demoRequested,
    false
  );

  const flagged = row({ demoRequested: true });
  assert.deepEqual(
    mergeProspect(
      flagged,
      { firmSlug: "acme", prototypeLive: true },
      false,
      NOW
    ),
    { demoRequested: false, prototypeLive: true }
  );
  assert.deepEqual(
    mergeProspect(row(), { demoRequested: true, firmSlug: "acme" }, false, NOW),
    { demoRequested: true }
  );
  assert.deepEqual(
    mergeProspect(
      row({ prototypeLive: true }),
      { demoRequested: true, firmSlug: "acme" },
      false,
      NOW
    ),
    { demoRequested: false }
  );
  assert.deepEqual(
    patchProspect(flagged, { firmSlug: "acme", prototypeLive: true }, [], NOW),
    { demoRequested: false, prototypeLive: true }
  );
  assert.deepEqual(
    patchProspect(flagged, { firmSlug: "acme", prototypeLive: false }, [], NOW),
    { prototypeLive: false }
  );
});

test("secondary contacts are validated, capped and deduplicated", () => {
  const ok = parseProspect({
    firmSlug: "a",
    secondaryContacts: [
      {
        email: " jo@acme.com ",
        linkedinUrl: "https://linkedin.com/in/jo",
        name: "Jo Lee",
        sentAt: 2e12,
        title: "",
      },
    ],
  });
  assert.deepEqual(ok.value.input.secondaryContacts, [
    {
      email: "jo@acme.com",
      linkedinUrl: "https://linkedin.com/in/jo",
      name: "Jo Lee",
      sentAt: 2e12,
    },
  ]);
  const error = (contacts) =>
    parseProspect({ firmSlug: "a", secondaryContacts: contacts }).error;
  assert.equal(error({}), "secondaryContacts: must be an array");
  assert.equal(
    error([{ email: "x@y.co" }]),
    "secondaryContacts[0].name: required"
  );
  assert.equal(
    error([{ email: "nope", name: "X" }]),
    "secondaryContacts[0].email: must be an email address"
  );
  assert.equal(
    error([{ email: "x@y.co", name: "X", sentAt: 1_700_000_000 }]),
    "secondaryContacts[0].sentAt: must be epoch milliseconds"
  );
  assert.equal(
    error([{ email: "x@y.co", linkedinUrl: "javascript:x", name: "X" }]),
    "secondaryContacts[0].linkedinUrl: must be an http(s) URL"
  );
  assert.equal(
    error([{ email: "x@y.co", name: "X", phone: "1" }]),
    "secondaryContacts[0].phone: unknown field"
  );
  assert.equal(
    error([{ email: "x@y.co", name: "N".repeat(201) }]),
    "secondaryContacts[0].name: at most 200 characters"
  );
  assert.equal(
    error([
      { email: "x@y.co", name: "X" },
      { email: "X@Y.co", name: "Y" },
    ]),
    "secondaryContacts[1].email: listed twice"
  );
  assert.equal(
    error(
      Array.from({ length: 11 }, (_, i) => ({ email: `p${i}@y.co`, name: "P" }))
    ),
    "secondaryContacts: at most 10"
  );
  // Upsert skips an empty list; PATCH clears it, like any other field.
  assert.deepEqual(
    parseProspect({ firmSlug: "a", secondaryContacts: [] }).value,
    { clear: [], input: { firmSlug: "a" } }
  );
  assert.deepEqual(
    parseProspect(
      { firmSlug: "a", followUpSentAt: null, secondaryContacts: [] },
      { clearable: true }
    ).value.clear,
    ["followUpSentAt", "secondaryContacts"]
  );
});

test("upsert merges secondary contacts by email; overwrite and PATCH replace them", () => {
  const jo = { email: "jo@acme.com", name: "Jo", sentAt: 2e12 };
  const existing = row({ secondaryContacts: [jo] });
  assert.deepEqual(
    mergeContacts(
      [jo],
      [
        { email: "JO@acme.com", name: "Joanne", repliedAt: 3e12, sentAt: 9e12 },
        { email: "max@acme.com", name: "Max" },
      ]
    ),
    [
      { email: "jo@acme.com", name: "Jo", repliedAt: 3e12, sentAt: 2e12 },
      { email: "max@acme.com", name: "Max" },
    ]
  );
  assert.deepEqual(
    mergeProspect(
      existing,
      { firmSlug: "acme", secondaryContacts: [{ ...jo }] },
      false,
      NOW
    ),
    {}
  );
  assert.deepEqual(
    mergeProspect(
      row(),
      { firmSlug: "acme", secondaryContacts: [jo] },
      false,
      NOW
    ),
    { secondaryContacts: [jo] }
  );
  const max = { email: "max@acme.com", name: "Max" };
  assert.deepEqual(
    mergeProspect(
      existing,
      { firmSlug: "acme", secondaryContacts: [max] },
      true,
      NOW
    ),
    { secondaryContacts: [max] }
  );
  assert.deepEqual(
    patchProspect(
      existing,
      { firmSlug: "acme", secondaryContacts: [max] },
      [],
      NOW
    ),
    { secondaryContacts: [max] }
  );
  assert.deepEqual(
    patchProspect(existing, { firmSlug: "acme" }, ["secondaryContacts"], NOW),
    { secondaryContacts: undefined }
  );
});

test("followUpSentAt is epoch ms, fills blanks on upsert and is set by PATCH", () => {
  assert.equal(
    parseProspect({ firmSlug: "a", followUpSentAt: 1_700_000_000 }).error,
    "followUpSentAt: must be epoch milliseconds"
  );
  assert.equal(
    parseProspect({ firmSlug: "a", followUpSentAt: 2e12 }).value.input
      .followUpSentAt,
    2e12
  );
  assert.deepEqual(
    mergeProspect(
      row(),
      { firmSlug: "acme", followUpSentAt: 2e12 },
      false,
      NOW
    ),
    { followUpSentAt: 2e12 }
  );
  assert.deepEqual(
    mergeProspect(
      row({ followUpSentAt: 2e12 }),
      { firmSlug: "acme", followUpSentAt: 3e12 },
      false,
      NOW
    ),
    {}
  );
  assert.deepEqual(
    patchProspect(
      row({ followUpSentAt: 2e12 }),
      { firmSlug: "acme", followUpSentAt: 3e12 },
      [],
      NOW
    ),
    { followUpSentAt: 3e12 }
  );
});
