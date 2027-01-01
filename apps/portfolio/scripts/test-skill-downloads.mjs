import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import index from "../public/.well-known/agent-skills/index.json" with {
  type: "json",
};
import { SKILL_GUIDES, skillInstall } from "../src/lib/constants.ts";

test("each guide installs the same archive as its ZIP link", () => {
  assert.deepEqual(
    index.skills.map(({ name }) => name).sort((a, b) => a.localeCompare(b)),
    SKILL_GUIDES.map(({ slug }) => slug).sort((a, b) => a.localeCompare(b))
  );
  for (const skill of index.skills) {
    const { command, download } = skillInstall(skill.name);
    assert.ok(command.endsWith(`--skill ${skill.name}`));
    assert.equal(skill.url, download);
    const bytes = readFileSync(
      new URL(`../public${download}`, import.meta.url)
    );
    const hash = createHash("sha256").update(bytes).digest("hex");
    assert.equal(skill.digest, `sha256:${hash}`);
  }
});
