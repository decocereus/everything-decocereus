import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import {
  diablo,
  guimarin,
  jordan,
  princeton,
  rock,
  rocket,
} from "../src/app/(dispatch)/firms.ts";
import { captions, sceneAt, speaker } from "../src/app/(dispatch)/playback.ts";

const firms = [diablo, princeton, jordan, guimarin, rock, rocket];
const AI_MENTION = /\bAI\b|assistant/i;
const GREETING = /this is|speaking/;
const EN_ROUTE = /on the way/;
const LOGGED = /^(Logged in (Jonas|ServiceTitan)|Added to board)$/;

for (const firm of firms) {
  for (const call of firm.calls) {
    test(`${call.id} has a recording and captions for each turn`, () => {
      const file = new URL(
        `../public/dispatch/${call.id}.mp3`,
        import.meta.url
      );
      assert.ok(statSync(file).size > 0);
      assert.ok(call.duration < 60);
      assert.equal(call.cues[0][0], 0);
      const vtt = decodeURIComponent(captions(call));
      for (const [i, [at, line]] of call.cues.entries()) {
        assert.ok(at < (call.cues[i + 1]?.[0] ?? call.duration));
        assert.ok(vtt.includes(line));
        assert.equal(sceneAt(firm, call, at).cue, i);
      }
    });
    test(`${call.id} sounds like the shop's front desk`, () => {
      const [greeting] = call.cues[0];
      assert.equal(greeting, 0);
      for (const [, line] of call.cues.slice(0, 6)) {
        assert.doesNotMatch(line, AI_MENTION);
      }
      assert.match(call.cues[0][1], GREETING);
      assert.deepEqual(
        call.cues.map((_, i) => speaker(i)),
        [
          ...new Array(3).fill(["Front desk", "Caller"]).flat(),
          ...new Array(4).fill("Dispatch update"),
        ]
      );
      const vtt = decodeURIComponent(captions(call));
      assert.doesNotMatch(vtt, AI_MENTION);
    });
    test(`${call.id} books after consent and rewinds without a stale job`, () => {
      const at = (cue) => sceneAt(firm, call, call.cues[cue][0]);
      assert.equal(at(3).status, "Open");
      assert.equal(at(4).status, "Offered");
      assert.equal(at(4).accepted, false);
      assert.equal(at(5).status, "Booked");
      assert.equal(at(5).accepted, true);
      assert.equal(at(5).sent, false);
      assert.equal(at(5).message, undefined);
      assert.match(at(5).activity, LOGGED);
      // Only an after-hours customer replies YES before the job is confirmed.
      assert.equal(at(6).status, firm.afterHours ? "Confirmed" : "Booked");
      assert.equal(Boolean(at(6).message.reply), firm.afterHours);
      assert.equal(at(6).sent, true);
      assert.ok(at(6).message.text.includes(at(6).slot));
      assert.equal(
        at(6).activity,
        firm.afterHours ? "Confirmed via SMS" : "Confirmation sent"
      );
      assert.equal(at(7).status, "Delayed");
      assert.ok(at(7).message.text.includes(at(7).eta));
      const end = sceneAt(firm, call, call.duration);
      assert.equal(end.handoff, true);
      assert.equal(end.texts.length, 3);
      assert.deepEqual(
        end.message,
        sceneAt(firm, call, call.cues[8][0]).message
      );
      if (call.id === "jordan-ac") {
        assert.equal(end.status, "On hold");
        assert.equal(end.exception.action, "Call Grace by 11:51 AM");
        assert.equal(end.exception.city, undefined);
        assert.ok(end.message.text.includes("11:51 AM"));
        assert.doesNotMatch(end.message.text, EN_ROUTE);
      } else {
        assert.equal(end.status, "En route");
        assert.ok(end.message.text.includes(end.eta));
        assert.deepEqual(end.exception, firm.exception);
        assert.ok(end.exception.city);
      }
      assert.equal(at(0).status, "Open");
      assert.equal(at(0).handoff, false);
      assert.equal(at(0).accepted, false);
    });
  }
}

test("after-hours confirmation precedes next-day arrival updates", () => {
  const afterHours = firms.filter((firm) => firm.afterHours);
  assert.deepEqual(
    afterHours.map((firm) => firm.id),
    ["diablo", "guimarin"]
  );
  for (const firm of afterHours) {
    for (const call of firm.calls) {
      const booking = sceneAt(firm, call, call.cues[6][0]);
      assert.equal(booking.day, "Tomorrow");
      assert.equal(booking.message.label, "7:16 PM");
      assert.ok(booking.message.reply.startsWith("YES"));
      assert.equal(sceneAt(firm, call, call.cues[7][0]).day, "Today");
    }
  }
  for (const firm of firms.filter((item) => !item.afterHours)) {
    const [call] = firm.calls;
    assert.equal(sceneAt(firm, call, call.cues[6][0]).day, "Today");
  }
});

test("each firm's headline names the board it updates", () => {
  const second = {
    "Dispatch board": "Watch your board fill in.",
    "Jonas Software board": "Watch Jonas book the job.",
    "ServiceTitan board": "Watch ServiceTitan update.",
  };
  for (const firm of firms) {
    assert.deepEqual(firm.headline, [
      "Hear the call.",
      second[firm.boardTitle],
    ]);
  }
  assert.equal(guimarin.exception.action, "Approve the chiller quote");
  assert.equal(guimarin.exception.city, "Columbia");
});

test("each firm names its own dispatch system and logo", () => {
  assert.deepEqual(
    firms.map((firm) => firm.boardTitle),
    [
      "ServiceTitan board",
      "ServiceTitan board",
      "Dispatch board",
      "Jonas Software board",
      "Dispatch board",
      "ServiceTitan board",
    ]
  );
  for (const firm of firms) {
    assert.ok(statSync(new URL(`../public${firm.logo}`, import.meta.url)).size);
    const ids = firm.calls.map((call) => call.id);
    assert.ok(ids.every((id) => id.startsWith(`${firm.id}-`)));
  }
});
