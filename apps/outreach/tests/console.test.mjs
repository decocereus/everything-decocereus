import assert from "node:assert/strict";
import test from "node:test";
import {
  callState,
  leadBooking,
  safeMeetingUrl,
  upcomingCalls,
} from "../src/lib/bookings.ts";
import { eventVerb, journey } from "../src/lib/events.ts";
import { progressByFirm } from "../src/lib/funnel.ts";
import {
  agentApiBase,
  agentInstructions,
  demoSplit,
  isActiveOutreach,
  linkSegments,
  mailtoUrl,
  matchesLeadFilter,
  recipient,
  restoredStatus,
  splitParagraphs,
  waitingCount,
  withTrackedUrl,
} from "../src/lib/leads.ts";
import {
  countdown,
  dayKey,
  feedGroup,
  monthGrid,
  zonedToInstant,
} from "../src/lib/time.ts";

const SECRET_WORDS = /bearer|token|secret|password/i;
let id = 0;
function event(eventType, extra = {}) {
  id += 1;
  return {
    _id: `e${id}`,
    eventType,
    firmSlug: "a",
    isLikelyBot: false,
    isTest: false,
    occurredAt: id * 1000,
    touch: "e1",
    ...extra,
  };
}

test("journey leads with the strongest action and never calls dwell a demo play", () => {
  const dwell = progressByFirm([
    event("prototype_viewed"),
    event("prototype_engaged", { trigger: "dwell" }),
  ]).get("a");
  assert.equal(dwell.demoPlayed, false);
  assert.deepEqual(journey(dwell, "sent"), {
    action: "Spent time on page",
    context: "1 view · e1",
  });

  const clicked = progressByFirm([
    event("prototype_viewed"),
    event("prototype_viewed"),
    event("prototype_engaged", { trigger: "demo_play" }),
    event("booking_cta_clicked", { placement: "header" }),
  ]).get("a");
  assert.equal(clicked.views, 2);
  assert.deepEqual(journey(clicked, "sent"), {
    action: "Clicked header CTA",
    context: "Played demo · e1",
  });
  assert.equal(journey(undefined, "draft").action, "Draft");
  assert.equal(
    eventVerb({ eventType: "prototype_engaged", trigger: "dwell" }),
    "Spent time on page"
  );
});

test("operator dates and times come from instants in Asia/Kolkata", () => {
  const at = zonedToInstant("2026-12-22", "21:30");
  assert.equal(new Date(at).toISOString(), "2026-12-22T16:00:00.000Z");
  // 11pm UTC is already the next day in IST.
  assert.equal(dayKey(Date.parse("2026-12-22T23:00:00Z")), "2026-12-23");
  assert.equal(zonedToInstant("2026-13-01", "10:00"), null);
  // A New York wall time across the March daylight-saving change.
  assert.equal(
    new Date(
      zonedToInstant("2027-03-15", "09:00", "America/New_York")
    ).toISOString(),
    "2027-03-15T13:00:00.000Z"
  );
  const now = zonedToInstant("2026-12-19", "09:00");
  assert.equal(
    feedGroup(zonedToInstant("2026-12-18", "23:50"), now),
    "Yesterday"
  );
  assert.equal(countdown(now + 3 * 3_600_000, undefined, now), "In 3 hours");
  assert.equal(
    countdown(zonedToInstant("2026-12-20", "21:30"), undefined, now),
    "Tomorrow, 9:30 PM"
  );
  assert.equal(countdown(now - 60_000, now + 60_000, now), "Now");
});

test("month grids start on Monday and cover whole weeks", () => {
  const weeks = monthGrid({ month: 12, year: 2026 });
  // December 1, 2026 is a Tuesday.
  assert.equal(weeks[0][0].key, "2026-11-30");
  assert.equal(weeks[0][1].key, "2026-12-01");
  assert.equal(weeks[0][0].inMonth, false);
  assert.ok(weeks.every((week) => week.length === 7));
  assert.equal(weeks.at(-1).at(-1).key, "2027-01-03");
});

test("bookings: upcoming order, lead choice, past is never attended, https only", () => {
  const now = 10_000_000;
  const booking = (extra) => ({
    _id: extra._id,
    firmSlug: "a",
    startMs: now + 60_000,
    status: "confirmed",
    ...extra,
  });
  const later = booking({ _id: "later", startMs: now + 7_200_000 });
  const soon = booking({ _id: "soon" });
  const past = booking({
    _id: "past",
    endTime: new Date(now - 60_000).toISOString(),
    startMs: now - 1_800_000,
  });
  const cancelled = booking({ _id: "cancelled", status: "cancelled" });
  const all = [later, past, cancelled, soon];
  assert.deepEqual(
    upcomingCalls(all, now).map((item) => item._id),
    ["soon", "later"]
  );
  assert.equal(leadBooking(all, undefined, now)._id, "soon");
  assert.equal(leadBooking(all, "past", now)._id, "past");
  assert.equal(leadBooking([past], undefined, now)._id, "past");
  assert.equal(callState(past, now), "past");
  assert.equal(callState(cancelled, now), "cancelled");
  assert.equal(safeMeetingUrl("http://meet.example"), undefined);
  assert.equal(safeMeetingUrl("javascript:alert(1)"), undefined);
  assert.equal(
    safeMeetingUrl("https://cal.com/video/x"),
    "https://cal.com/video/x"
  );
});

function prospect(extra = {}) {
  return {
    email: "",
    firmSlug: "firm",
    outreachStatus: "lead",
    owner: "",
    ...extra,
  };
}

test("lead queue filters split waiting firms into ready and review", () => {
  const ready = prospect({
    email: "owner@firm.com",
    emailBody: "Hi",
    emailSubject: "Calls",
    firmSlug: "ready",
    outreachStatus: "draft",
  });
  const incomplete = prospect({
    email: "owner@firm.com",
    emailBody: "  ",
    emailSubject: "Calls",
    firmSlug: "incomplete",
    outreachStatus: "draft",
  });
  const fresh = prospect({ firmSlug: "fresh" });
  const skipped = prospect({ firmSlug: "skipped", outreachStatus: "skipped" });
  const sent = prospect({ firmSlug: "sent", outreachStatus: "sent" });
  const all = [ready, incomplete, fresh, skipped, sent];
  const slugs = (filter) =>
    all
      .filter((item) => matchesLeadFilter(item, filter))
      .map((item) => item.firmSlug);
  assert.deepEqual(slugs("waiting"), ["ready", "incomplete", "fresh"]);
  assert.deepEqual(slugs("ready"), ["ready"]);
  assert.deepEqual(slugs("review"), ["incomplete", "fresh"]);
  assert.deepEqual(slugs("skipped"), ["skipped"]);
  assert.equal(waitingCount([...all, ready]), 3);
  assert.equal(restoredStatus(ready), "draft");
  assert.equal(restoredStatus(fresh), "lead");
});

test("pipeline keeps sent firms and firms with evidence only", () => {
  const progress = progressByFirm([
    event("prototype_viewed", { firmSlug: "skipped-visited" }),
  ]);
  const keep = (item) => isActiveOutreach(item, progress.get(item.firmSlug));
  assert.equal(keep(prospect({ outreachStatus: "sent" })), true);
  assert.equal(keep(prospect({ outreachStatus: "draft" })), false);
  assert.equal(keep(prospect({ outreachStatus: "skipped" })), false);
  assert.equal(
    keep(prospect({ firmSlug: "skipped-visited", outreachStatus: "skipped" })),
    true
  );
});

test("the email carries the first-email tracked link and opens in Mail", () => {
  const body =
    "Built you a demo: https://agents.decocereus.com/diablo-plumbing.\n\nAlso https://agents.decocereus.com/diablo-plumbing-two and https://agents.decocereus.com/diablo-plumbing?s=e2";
  const tracked = withTrackedUrl(body, "diablo-plumbing");
  assert.equal(
    tracked,
    "Built you a demo: https://agents.decocereus.com/diablo-plumbing?s=e1.\n\nAlso https://agents.decocereus.com/diablo-plumbing-two and https://agents.decocereus.com/diablo-plumbing?s=e2"
  );
  // Already tracked stays as is.
  assert.equal(withTrackedUrl(tracked, "diablo-plumbing"), tracked);
  assert.deepEqual(
    linkSegments(tracked, "diablo-plumbing")
      .filter((part) => part.url)
      .map((part) => part.url),
    [
      "https://agents.decocereus.com/diablo-plumbing?s=e1",
      "https://agents.decocereus.com/diablo-plumbing?s=e2",
    ]
  );
  assert.deepEqual(
    splitParagraphs("One\nline\n\n\nTwo").map((part) => part.text),
    ["One\nline", "Two"]
  );
  const url = mailtoUrl({
    body: "Hi Sam,\n\nSee https://agents.decocereus.com/a?s=e1 & reply",
    email: "sam+ops@firm.com",
    subject: "Missed calls?",
  });
  assert.equal(
    url,
    "mailto:sam%2Bops%40firm.com?subject=Missed%20calls%3F&body=Hi%20Sam%2C%0A%0ASee%20https%3A%2F%2Fagents.decocereus.com%2Fa%3Fs%3De1%20%26%20reply"
  );
  assert.equal(
    recipient({ email: "sam@firm.com", owner: "Sam Diaz" }),
    "Sam Diaz <sam@firm.com>"
  );
  assert.equal(recipient({ email: "sam@firm.com", owner: "" }), "sam@firm.com");
});

test("agent instructions point at the site origin and carry no secrets", () => {
  const base = agentApiBase("https://utmost-wolf-519.convex.cloud");
  assert.equal(base, "https://utmost-wolf-519.convex.site/api");
  const text = agentInstructions(base);
  assert.ok(text.includes("`~/.config/decocereus-outreach/config.json`"));
  assert.ok(text.includes("`https://utmost-wolf-519.convex.site/api`"));
  assert.doesNotMatch(text, SECRET_WORDS);
});

test("sent firms split by demo, counting how far each got", () => {
  const progress = progressByFirm([
    event("prototype_engaged", { firmSlug: "demo-engaged" }),
    event("booking_completed", { bookingUid: "b1", firmSlug: "demo-booked" }),
    event("prototype_viewed", { firmSlug: "plain-viewed" }),
    event("booking_cta_clicked", { firmSlug: "plain-clicked" }),
    event("prototype_engaged", { firmSlug: "waiting" }),
  ]);
  const sent = (firmSlug, prototypeLive) =>
    prospect({ firmSlug, outreachStatus: "sent", prototypeLive });
  const split = demoSplit(
    [
      sent("demo-engaged", true),
      sent("demo-booked", true),
      sent("demo-quiet", true),
      sent("plain-viewed", false),
      sent("plain-clicked", undefined),
      prospect({ demoRequested: true, firmSlug: "waiting" }),
    ],
    progress
  );
  assert.deepEqual(split, {
    withDemo: { booked: 1, engaged: 2, sent: 3 },
    withoutDemo: { booked: 0, engaged: 1, sent: 2 },
  });
  assert.deepEqual(demoSplit([], progress), {
    withDemo: { booked: 0, engaged: 0, sent: 0 },
    withoutDemo: { booked: 0, engaged: 0, sent: 0 },
  });
});
