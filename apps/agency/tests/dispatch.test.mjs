import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import {
  clarion,
  diablo,
  guimarin,
  jordan,
  princeton,
  rock,
  rocket,
  silverstate,
  stewart,
} from "../src/app/(dispatch)/firms.ts";
import {
  beats,
  captions,
  focus,
  lineAt,
  sceneAt,
  speaker,
  split,
  street,
} from "../src/app/(dispatch)/playback.ts";

const MP3 = /\/dispatch\/\$\{call\.id\}\.mp3\?v=2/;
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
const AI_MENTION = /\bAI\b|assistant|automated|\bbot\b/i;
const GREETING = /this is|speaking/;
const SECTIONS = /<!--(?:backdrop|exterior|callers)-->/;
const source = (path) =>
  readFileSync(
    new URL(`../src/app/(dispatch)/${path}`, import.meta.url),
    "utf8"
  );

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.039_28 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

for (const firm of firms) {
  for (const call of firm.calls) {
    test(`${call.id} has a recording, captions and stage lines in step`, () => {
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
      assert.equal(call.lines[0][0], 0);
      for (const [i, line] of call.lines.entries()) {
        const [at, text] = line;
        assert.ok(at < (call.lines[i + 1]?.[0] ?? call.duration), text);
        assert.equal(lineAt(call, at), i);
        // The underlined phrase sits inside one visual line.
        assert.ok(text.split("|").some((part) => part.includes(focus(line))));
      }
    });

    test(`${call.id} sounds like the shop's own front desk`, () => {
      assert.match(call.cues[0][1], GREETING);
      assert.ok(call.cues[0][1].includes(firm.desk));
      for (const [, line] of call.cues.slice(0, 6)) {
        assert.doesNotMatch(line, AI_MENTION);
      }
      const [[booked]] = call.cues.slice(6);
      for (const [start, text] of call.lines.filter(([at]) => at < booked)) {
        assert.doesNotMatch(text, AI_MENTION, `${start}`);
      }
      assert.deepEqual(
        call.cues.map((_, i) => speaker(i)),
        [
          ...new Array(3).fill(["Front desk", "Caller"]).flat(),
          ...new Array(4).fill("Dispatch update"),
        ]
      );
      assert.doesNotMatch(decodeURIComponent(captions(call)), AI_MENTION);
    });

    test(`${call.id} plays the four beats in order and rewinds cleanly`, () => {
      const at = (cue) => sceneAt(firm, call, call.cues[cue][0]);
      assert.deepEqual(
        call.cues.map((_, cue) => at(cue).beat),
        [0, 0, 0, 0, 0, 0, 1, 2, 2, 3]
      );
      assert.deepEqual(
        beats.map(({ cue }) => at(cue).beat),
        [0, 1, 2, 3]
      );
      // Beat 1: the call. The slot is open and nobody has texted yet.
      for (const cue of [0, 3, 5]) {
        assert.equal(at(cue).booked, false);
        assert.equal(at(cue).sms, undefined);
        assert.equal(at(cue).decision, false);
      }
      assert.equal(at(4).status, "Offered");
      assert.equal(at(5).status, "Booked");
      // Beat 2: the board fills and the caller gets the window by text.
      assert.equal(at(6).booked, true);
      assert.equal(at(6).status, firm.afterHours ? "Confirmed" : "Booked");
      assert.ok(
        at(6).sms.detail.includes(firm.afterHours ? "tomorrow" : "today")
      );
      assert.equal(at(6).decision, false);
      // Beat 3: the tech runs late and the customer hears first.
      assert.equal(at(7).status, "Delayed");
      assert.ok(at(7).sms.detail.includes(at(7).eta));
      assert.equal(at(7).decision, false);
      assert.equal(at(8).decision, false);
      // Beat 4: the note lands with one decision for the dispatcher.
      assert.equal(at(9).decision, true);
      const end = sceneAt(firm, call, call.duration);
      assert.equal(end.beat, 3);
      assert.equal(end.decision, true);
      if (call.id === "jordan-ac") {
        assert.equal(end.status, "On hold");
        assert.equal(end.sms.title, "Call requested");
        assert.equal(end.exception.action, "Call Grace by 11:51 AM");
        assert.equal(end.exception.city, undefined);
      } else {
        assert.equal(end.status, "En route");
        assert.equal(end.sms.title, "On the way");
        assert.ok(end.sms.detail.endsWith(street(call.address)));
        assert.deepEqual(end.exception, firm.exception);
        assert.ok(end.exception.city);
      }
      assert.deepEqual(at(0), sceneAt(firm, call, 0));
    });
  }
}

function checkClock(firm, call) {
  const at = (cue) => sceneAt(firm, call, call.cues[cue][0]);
  for (const cue of [0, 5, 6]) {
    assert.equal(at(cue).night, firm.afterHours);
    assert.equal(at(cue).day, firm.afterHours ? "Tomorrow" : "Today");
  }
  for (const cue of [7, 9]) {
    assert.equal(at(cue).night, false);
    assert.equal(at(cue).day, "Today");
  }
  assert.equal(at(0).time, firm.afterHours ? "7:15 PM" : "9:15 AM");
  assert.equal(at(6).time, firm.afterHours ? "7:16 PM" : "9:16 AM");
  if (firm.afterHours) {
    assert.equal(at(7).time, `Next ${call.period}`);
    assert.equal(at(6).sms.title, "Text confirmed");
  }
}

test("after-hours firms open at night and wake up to the next morning", () => {
  const afterHours = firms.filter((firm) => firm.afterHours);
  assert.deepEqual(
    afterHours.map((firm) => firm.id),
    ["diablo", "guimarin", "silverstate"]
  );
  for (const firm of firms) {
    for (const call of firm.calls) {
      checkClock(firm, call);
    }
  }
});

test("Jordan holds the AC visit and hands the callback to a person", () => {
  const [ac, water] = jordan.calls;
  const held = sceneAt(jordan, ac, ac.cues[8][0]);
  assert.equal(held.held, true);
  assert.equal(held.sms.detail, "Grace leaves at noon");
  assert.deepEqual(split(held.exception.action), ["Call Grace", "by 11:51 AM"]);
  assert.equal(sceneAt(jordan, ac, ac.cues[7][0]).held, false);
  assert.equal(sceneAt(jordan, water, water.duration).held, false);
});

test("each stage color keeps cream type at 7:1 or better", () => {
  const stages = Object.fromEntries(firms.map((firm) => [firm.id, firm.stage]));
  assert.deepEqual(stages, {
    clarion: "#0d4670",
    diablo: "#8e1917",
    guimarin: "#963509",
    jordan: "#064d2d",
    princeton: "#850b2c",
    rock: "#8f2519",
    rocket: "#233884",
    silverstate: "#0a5677",
    stewart: "#2b4596",
  });
  for (const firm of firms) {
    assert.ok(contrast(firm.stage, "#fff9e9") >= 7, firm.id);
    assert.ok(firm.today && firm.running && firm.state.length === 2);
  }
});

test("each firm has its own street, building and two callers", () => {
  const base = source("scene/base.svg");
  for (const mark of [
    "%LOGO%",
    "%BOARD%",
    "%EARLIER%",
    ...SECTIONS.source.match(/backdrop|exterior|callers/g),
  ]) {
    assert.ok(base.includes(mark), mark);
  }
  // Pattern and symbol ids are prefixed so they can't collide with other inline SVG.
  for (const [, id] of base.matchAll(/ id="([^"]+)"/g)) {
    assert.ok(id.startsWith("ds-"), id);
  }
  for (const firm of firms) {
    const parts = source(`scene/${firm.id}.svg`).split(SECTIONS);
    assert.equal(parts.length, 4, firm.id);
    assert.ok(parts[2].trim().length > 0, firm.id);
    assert.equal(parts[3].match(/class="caller" data-call="[01]"/g).length, 2);
  }
  assert.ok(source("scene/guimarin.svg").includes('class="flash"'));
  assert.ok(source("scene/rocket.svg").includes('class="steam"'));
  assert.ok(source("scene/silverstate.svg").includes('class="flash"'));
  assert.ok(source("scene/clarion.svg").includes('class="steam"'));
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
      "ServiceTitan board",
      "Dispatch board",
      "Dispatch board",
    ]
  );
  // Each shop has its own front desk voice.
  assert.equal(new Set(firms.map((firm) => firm.desk)).size, firms.length);
  assert.equal(guimarin.exception.action, "Approve the chiller quote");
  assert.equal(guimarin.exception.city, "Columbia");
  for (const firm of firms) {
    assert.ok(statSync(new URL(`../public${firm.logo}`, import.meta.url)).size);
    assert.ok(["white", "pill"].includes(firm.mark));
    const ids = firm.calls.map((call) => call.id);
    assert.ok(ids.every((id) => id.startsWith(`${firm.id}-`)));
  }
});

test("the page keeps its booking links, anchors and tracking", () => {
  const page = source("dispatch-page.tsx");
  const demo = source("demo.tsx");
  for (const placement of ["header", "footer"]) {
    assert.ok(page.includes(`placement="${placement}"`), placement);
  }
  assert.ok(demo.includes('placement="demo"'));
  assert.ok(page.includes('id="start"'));
  assert.ok(page.includes('href="#demo"'));
  assert.ok(page.includes('id="your-team"'));
  assert.ok(page.includes("<DispatchTracker"));
  assert.ok(demo.includes('id="demo"'));
  assert.ok(demo.includes('trackEngaged(firm.slug, "demo_play")'));
  assert.match(demo, MP3);
  assert.ok(demo.includes("preservesPitch = true"));
  assert.ok(demo.includes("const RATE = 1.1"));
  assert.ok(demo.includes("Simulated call · No real messages sent"));
  const labels = source("dispatch-book-link.tsx");
  assert.ok(labels.includes('header: "Book a call"'));
  assert.ok(labels.includes('footer: "Book 15 min with Amartya"'));
});
