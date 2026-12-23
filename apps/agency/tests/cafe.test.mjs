import assert from "node:assert/strict";
import test from "node:test";
import { frameRoom } from "../src/components/cafe-motion.ts";
import { createWork } from "../src/components/cafe-work.ts";

const run = (counter, seconds, each = () => undefined) => {
  for (let i = 0; i < seconds * 60; i += 1) {
    counter.step(1 / 60);
    each(counter.work);
  }
};

test("work piles up until the machine arrives", () => {
  const counter = createWork();
  run(counter, 20);
  assert.ok(counter.work.pile >= 3 && counter.work.pile <= 11);
  assert.equal(counter.work.cat, null);
});

test("the machine lands, clears the pile and keeps up", () => {
  const counter = createWork();
  run(counter, 4);
  const before = counter.work.finished;
  counter.work.scene = "install";
  run(counter, 7);
  assert.equal(counter.work.lift, 0);
  assert.equal(counter.work.pile, 0);
  assert.ok(counter.work.finished > before + 5);
});

test("the cat stops the machine, which asks, then puts it in the tray", () => {
  const counter = createWork();
  counter.work.scene = "install";
  run(counter, 5);
  counter.work.scene = "calm";
  const seen = new Set();
  run(counter, 30, ({ cat }) => seen.add(cat?.mode));
  assert.deepEqual([...seen].filter(Boolean), ["riding", "asking", "tray"]);
});

test("sheets never overlap on the belt or share a drawing", () => {
  const counter = createWork();
  run(counter, 60, (work) => {
    if (work.finished > 2) {
      work.scene = "calm";
    }
    const ids = work.sheets.map((sheet) => sheet.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});

test("the café fills the frame at every screen shape", () => {
  for (const [width, height] of [
    [320, 260],
    [390, 420],
    [820, 560],
    [1440, 460],
    [1920, 700],
  ]) {
    for (const near of [false, true]) {
      const { scale, x, y } = frameRoom(width, height, near);
      assert.ok(scale > 0.1 && scale < 3, `${width}×${height}`);
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
    }
  }
});
