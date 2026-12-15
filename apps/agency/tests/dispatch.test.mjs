import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { diablo, jordan, princeton } from "../src/app/(dispatch)/firms.ts";
import { captions, sceneAt } from "../src/app/(dispatch)/playback.ts";

for (const firm of [diablo, princeton, jordan]) {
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
    test(`${call.id} books after consent and rewinds without a stale job`, () => {
      const at = (cue) => sceneAt(firm, call, call.cues[cue][0]);
      assert.equal(at(4).status, "Offered");
      assert.equal(at(5).booked, false);
      assert.equal(at(6).status, "Confirmed");
      assert.ok(at(6).texts[0].text.includes(at(6).slot));
      assert.equal(at(7).status, "Delayed");
      assert.ok(at(7).texts[1].text.includes(at(7).eta));
      const end = sceneAt(firm, call, call.duration);
      assert.equal(end.handoff, true);
      if (call.id === "jordan-ac") {
        assert.equal(end.status, "On hold");
        assert.ok(end.exception[0].includes("11:51 AM"));
        assert.ok(end.texts[2].text.includes("11:51 AM"));
      } else {
        assert.equal(end.status, "En route");
        assert.ok(end.texts[2].text.includes(end.eta));
        assert.deepEqual(end.exception, firm.exception);
      }
      assert.equal(at(0).status, "Open");
      assert.equal(at(0).handoff, false);
      assert.equal(at(0).booked, false);
    });
  }
}

test("after-hours confirmation precedes next-day arrival updates", () => {
  for (const call of diablo.calls) {
    const booking = sceneAt(diablo, call, call.cues[6][0]);
    assert.equal(booking.day, "Tomorrow");
    assert.ok(booking.texts[0].reply.startsWith("YES"));
    assert.equal(sceneAt(diablo, call, call.cues[7][0]).day, "Today");
  }
});
