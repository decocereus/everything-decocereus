// Desktop OAuth consent on Astra. Keep client credentials and refresh tokens off stdout.
import { createHash, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join } from "node:path";

const [, , destination] = process.argv;
if (!destination) {
  throw new Error("Choose a private output path outside the repository");
}
const config = JSON.parse(
  readFileSync(
    process.env.GSC_DESKTOP_CLIENT ??
      join(homedir(), "Library/Application Support/gogcli/credentials.json"),
    "utf8"
  )
);
const { client_id, client_secret } = config.installed ?? config;
if (!(client_id && client_secret)) {
  throw new Error("Desktop OAuth client missing");
}
const scope = "https://www.googleapis.com/auth/webmasters.readonly";
const nonce = () => randomBytes(32).toString("base64url");
const state = nonce();
const verifier = nonce();
const port = Number(process.env.GSC_PORT || 43_857);
const origin = `http://127.0.0.1:${port}`;
const redirect_uri = `${origin}/callback`;
const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
url.search = new URLSearchParams({
  access_type: "offline",
  client_id,
  code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  code_challenge_method: "S256",
  prompt: "consent select_account",
  redirect_uri,
  response_type: "code",
  scope,
  state,
}).toString();
async function exchange(code) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    body: new URLSearchParams({
      client_id,
      client_secret,
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri,
    }),
    method: "POST",
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json();
  if (!(response.ok && data.refresh_token) || data.scope !== scope) {
    throw new Error("OAuth grant unavailable");
  }
  writeFileSync(
    destination,
    JSON.stringify({
      client_id,
      client_secret,
      refresh_token: data.refresh_token,
    }),
    { flag: "wx", mode: 0o600 }
  );
}
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  if (req.headers.host !== new URL(origin).host || req.method !== "GET") {
    return res.writeHead(400).end();
  }
  const { pathname, searchParams } = new URL(req.url, origin);
  if (pathname === "/connect") {
    return res.writeHead(302, { Location: url.href }).end();
  }
  if (pathname !== "/callback" || searchParams.get("state") !== state) {
    return res.writeHead(404).end();
  }
  if (!searchParams.has("code")) {
    return res.end("Google access was not granted. You can close this window.");
  }
  try {
    await exchange(searchParams.get("code"));
    res.end(
      "Read-only Search Console access granted. You can close this window."
    );
    console.log("Consent complete");
    server.close();
  } catch {
    res
      .writeHead(400)
      .end(
        "Unable to save a read-only grant. Please return to Outreach setup."
      );
  }
});
server.listen(port, "127.0.0.1", () => console.log(`${origin}/connect`));
setTimeout(() => server.close(), 1_200_000).unref();
