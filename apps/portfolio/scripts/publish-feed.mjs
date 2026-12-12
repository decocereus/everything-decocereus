import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, realpath, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, extname, join, sep } from "node:path";
import { parseArgs } from "node:util";
import { put } from "@vercel/blob";
import { FEED_PATHNAME, isPortfolioFeed } from "../src/lib/portfolio-feed.ts";
import { readUsage } from "./t3-usage.mjs";

const ROOT = join(import.meta.dirname, "..");
const FALLBACK = join(ROOT, "src/lib/portfolio-feed-fallback.json");
const MAX_IMAGE_BYTES = 1_500_000;
const NOTE_LENGTH = { max: 110, min: 20 };
const CONTENT_TYPES = {
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

// Scheduled runs use a worktree, and only the main checkout has .env.local.
function environmentFile() {
  const gitDirectory = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { cwd: ROOT, encoding: "utf8" }
  ).trim();
  return join(dirname(gitDirectory), "apps/portfolio/.env.local");
}

async function approvedImage(project, image) {
  const repo = project.repo.replace("~", homedir());
  const file = await realpath(join(repo, image));
  const folders = await Promise.all(
    project.imageDirs.map((folder) => realpath(join(repo, folder)))
  );
  if (!folders.some((folder) => file.startsWith(folder + sep))) {
    throw new Error(`${project.id}: image is outside its approved folders`);
  }
  const extension = extname(file).toLowerCase();
  const contentType = CONTENT_TYPES[extension];
  const bytes = await readFile(file);
  if (!contentType || bytes.length > MAX_IMAGE_BYTES) {
    throw new Error(`${project.id}: use a JPEG, PNG or WebP under 1.5 MB`);
  }
  return { bytes, contentType, extension };
}

export async function checkDraft(draft, approved) {
  if (!Array.isArray(draft) || draft.length === 0 || draft.length > 4) {
    throw new Error("The draft needs between one and four projects");
  }
  if (new Set(draft.map(({ id }) => id)).size !== draft.length) {
    throw new Error("The draft lists a project twice");
  }
  return await Promise.all(
    draft.map(async ({ fit = "cover", id, image, note }) => {
      const project = approved.find((candidate) => candidate.id === id);
      if (!project) {
        throw new Error(`${id} is not in automation/projects.json`);
      }
      if (
        typeof note !== "string" ||
        note.length < NOTE_LENGTH.min ||
        note.length > NOTE_LENGTH.max ||
        note.includes("—")
      ) {
        throw new Error(`${id}: write 20 to 110 characters with no em dash`);
      }
      return {
        fit,
        image: image ? await approvedImage(project, image) : null,
        note,
        project,
      };
    })
  );
}

async function upload(pathname, body, options) {
  const { url } = await put(pathname, body, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    ...options,
  });
  return url;
}

async function publishImage(id, image, fit) {
  if (!image) {
    return null;
  }
  const hash = createHash("sha256")
    .update(image.bytes)
    .digest("hex")
    .slice(0, 12);
  const src = await upload(
    `portfolio-desk/${id}-${hash}${image.extension}`,
    image.bytes,
    { contentType: image.contentType }
  );
  return { fit, src };
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      "dry-run": { type: "boolean" },
      "update-fallback": { type: "boolean" },
    },
  });
  if (positionals.length !== 1) {
    throw new Error("Usage: node scripts/publish-feed.mjs [--dry-run] <draft>");
  }
  const [draft, approved] = await Promise.all(
    [positionals[0], join(ROOT, "automation/projects.json")].map(async (path) =>
      JSON.parse(await readFile(path, "utf8"))
    )
  );
  const entries = await checkDraft(draft, approved);
  const usage = await readUsage();
  if (values["dry-run"]) {
    console.log(JSON.stringify({ draft, usage }, null, 2));
    return;
  }

  process.loadEnvFile(environmentFile());
  const feed = {
    projects: await Promise.all(
      entries.map(async ({ fit, image, note, project }) => ({
        href: project.href,
        id: project.id,
        image: await publishImage(project.id, image, fit),
        name: project.name,
        note,
      }))
    ),
    updatedAt: new Date().toISOString(),
    usage,
    version: 1,
  };
  if (!isPortfolioFeed(feed)) {
    throw new Error("The site would reject this feed, so it was not published");
  }
  const body = `${JSON.stringify(feed, null, 2)}\n`;
  const url = await upload(FEED_PATHNAME, body, {
    cacheControlMaxAge: 300,
    contentType: "application/json",
  });
  if (values["update-fallback"]) {
    await writeFile(FALLBACK, body);
  }
  console.log(`Published ${url}`);
}

if (import.meta.main) {
  await main();
}
