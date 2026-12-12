import assert from "node:assert/strict";
import test from "node:test";
import {
  camera,
  createTimeline,
  storyLength,
} from "../src/components/timeline.ts";
import { CHAPTERS } from "../src/lib/content.ts";

const chapters = CHAPTERS.map((chapter) => chapter.beats);
const weights = chapters.flat();
const timeline = createTimeline(chapters);
const sum = (values) => values.reduce((total, value) => total + value, 0);

function at(stage, fraction = 0.5) {
  return (
    (sum(weights.slice(0, stage)) + fraction * weights[stage]) / sum(weights)
  );
}

test("the story spans 2.55 viewports with bounds for short and tall screens", () => {
  assert.equal(storyLength(360), storyLength(520));
  assert.equal(storyLength(900), 2295);
  assert.equal(storyLength(1600), storyLength(1150));
});

test("native scroll can skip, reverse and overshoot the story", () => {
  assert.equal(timeline(-1, false).stage, 0);
  assert.equal(timeline(2, false).stage, 8);
  for (const stage of [0, 8, 4, 7, 6, 5, 3, 2, 1, 0]) {
    assert.equal(timeline(at(stage), false).stage, stage);
  }
});

test("seven captions cover nine stages in either motion mode", () => {
  const captions = [0, 1, 2, 3, 4, 5, 5, 6, 6];
  assert.equal(chapters.length, 7);
  assert.equal(weights.length, captions.length);
  for (const still of [true, false]) {
    for (const [stage, chapter] of captions.entries()) {
      for (const fraction of [0, 0.99]) {
        const pose = timeline(at(stage, fraction), still);
        assert.equal(pose.stage, stage);
        assert.equal(pose.chapter, chapter);
      }
    }
  }
});

test("both shared captions get more scroll than any single beat caption", () => {
  const longestSingle = Math.max(...chapters.slice(0, 5).map(sum));
  for (const beats of chapters.slice(5)) {
    assert.ok(sum(beats) > longestSingle);
    assert.ok(beats.every((weight) => weight > 0));
  }
});

test("reduced motion holds the camera and changes the light on the final stage", () => {
  for (const mobile of [true, false]) {
    const view = (progress) =>
      camera(timeline(progress, true), mobile, 130, 130, 500);
    for (const stage of weights.keys()) {
      assert.equal(view(at(stage)), view(0));
    }
  }
  assert.equal(timeline(at(7), true).evening, 0);
  assert.equal(timeline(at(8), true).evening, 1);
});
