import assert from "node:assert/strict";
import test from "node:test";
import {
  camera,
  createTimeline,
  storyLength,
} from "../src/components/timeline.ts";
import { CHAPTERS } from "../src/lib/content.ts";

const weights = CHAPTERS.map((chapter) => chapter.weight);
const timeline = createTimeline(weights);
const sum = (values) => values.reduce((total, value) => total + value, 0);

function at(chapter, fraction = 0.5) {
  return (
    (sum(weights.slice(0, chapter)) + fraction * weights[chapter]) /
    sum(weights)
  );
}

test("Version A bounds the distance for very short and very tall screens", () => {
  assert.equal(storyLength(360), storyLength(520));
  assert.equal(storyLength(800), 2040);
  assert.equal(storyLength(1600), storyLength(1150));
});

test("native scroll can skip, reverse and overshoot the story", () => {
  assert.equal(timeline(-1, false).chapter, 0);
  assert.equal(timeline(2, false).chapter, 8);
  for (const chapter of [0, 8, 4, 7, 6, 5, 3, 2, 1, 0]) {
    assert.equal(timeline(at(chapter), false).chapter, chapter);
  }
});

test("the refund only clears during the walkthrough, even with motion off", () => {
  for (const still of [true, false]) {
    assert.equal(timeline(at(6, 0.9), still).cleared, true);
    assert.equal(timeline(at(6, 0.1), still).cleared, false);
    assert.equal(timeline(at(7), still).cleared, true);
  }
});

test("reduced motion keeps the camera still across all chapters", () => {
  for (const mobile of [true, false]) {
    const view = (progress) =>
      camera(timeline(progress, true), mobile, 130, 130, 500);
    for (const chapter of CHAPTERS.keys()) {
      assert.equal(view(at(chapter)), view(0));
    }
  }
});
