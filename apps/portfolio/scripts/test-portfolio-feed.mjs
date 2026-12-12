import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { checkDraft } from "./publish-feed.mjs";
import { summarizeUsage } from "./t3-usage.mjs";

const window = { since: "2026-09-14", until: "2026-12-12" };
const bucket = (day, provider, tokens) => ({
  day,
  provider,
  totals: {
    cacheCreationTokens: 0,
    cachedInputTokens: tokens,
    outputTokens: 2,
    reasoningTokens: 1,
    uncachedInputTokens: 0,
  },
});
const note = "I'm fixing the thing that was broken.";
let approved;
let repo;

before(async () => {
  repo = await mkdtemp(join(tmpdir(), "portfolio-feed-"));
  await mkdir(join(repo, "docs"));
  await writeFile(join(repo, "docs/shot.png"), "image");
  await writeFile(join(repo, "private.png"), "image");
  await symlink(join(repo, "private.png"), join(repo, "docs/link.png"));
  approved = [
    { href: null, id: "one", imageDirs: ["docs"], name: "One", repo },
  ];
});

after(() => rm(repo, { recursive: true }));

test("adds usage across providers without counting reasoning twice", () => {
  const usage = summarizeUsage(
    {
      buckets: [
        bucket("2026-12-02", "codex", 8),
        bucket("2026-12-01", "claude", 98),
        bucket("2026-12-02", "claude", 98),
      ],
      sources: [{ status: "ok" }, { status: "missing" }],
    },
    window
  );
  assert.equal(usage.activeDays, 2);
  assert.deepEqual(usage.providers, [
    { firstDay: "2026-12-01", name: "Claude", tokens: 200 },
    { firstDay: "2026-12-02", name: "Codex", tokens: 10 },
  ]);
});

test("refuses partial usage instead of publishing a low total", () => {
  assert.throws(() =>
    summarizeUsage({ buckets: [], sources: [{ status: "failed" }] }, window)
  );
});

test("accepts an approved project with an approved image", async () => {
  const [entry] = await checkDraft(
    [{ id: "one", image: "docs/shot.png", note }],
    approved
  );
  assert.equal(entry.image.contentType, "image/png");
});

test("rejects unapproved projects and images, including through links", async () => {
  for (const item of [
    { id: "other", note },
    { id: "one", image: "private.png", note },
    { id: "one", image: "docs/../private.png", note },
    { id: "one", image: "docs/link.png", note },
    { id: "one", note: "Too short" },
  ]) {
    // biome-ignore lint/performance/noAwaitInLoops: each case is independent and cheap
    await assert.rejects(checkDraft([item], approved));
  }
});
