import { ConvexError } from "convex/values";

// Verifies the short-lived token apps/outreach mints for the signed-in browser:
// "<expMs>.<hexSig>", where hexSig is HMAC-SHA256 of "convex:<expMs>" under OUTREACH_AUTH_SECRET.
// Web Crypto only, so it runs in Convex's default runtime.
const TOKEN = /^(\d{13})\.([0-9a-f]{64})$/;
const encoder = new TextEncoder();

export function constantTimeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let diff = left.length === right.length ? 0 : 1;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    // biome-ignore lint/suspicious/noBitwiseOperators: OR-accumulating XORs keeps the comparison constant-time
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { hash: "SHA-256", name: "HMAC" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message)
  );
  return Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

export async function verifyAuthToken(
  token: string,
  secret: string,
  now = Date.now()
): Promise<boolean> {
  const match = TOKEN.exec(token);
  if (!(match && secret)) {
    return false;
  }
  const [, expires, signature] = match;
  const expected = await hmacHex(secret, `convex:${expires}`);
  return constantTimeEqual(signature, expected) && now < Number(expires);
}

export async function assertAuthToken(token: string): Promise<void> {
  const secret = process.env.OUTREACH_AUTH_SECRET;
  if (!(secret && (await verifyAuthToken(token, secret)))) {
    throw new ConvexError("Unauthorized");
  }
}

export function bearerMatches(header: string | null, secret: string): boolean {
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return token !== "" && constantTimeEqual(token, secret);
}

// The agent control plane reads and writes prospect data, so it has its own token.
// OUTREACH_INGEST_SECRET only lets apps/agency post events to /ingest.
const MIN_AGENT_TOKEN = 32;

export type AgentAuth = "ok" | "denied" | "unset";

export function verifyAgentBearer(request: Request): AgentAuth {
  const token = process.env.OUTREACH_AGENT_TOKEN;
  // Fails closed on a missing or guessable token.
  if (!token || token.length < MIN_AGENT_TOKEN) {
    return "unset";
  }
  return bearerMatches(request.headers.get("authorization"), token)
    ? "ok"
    : "denied";
}
