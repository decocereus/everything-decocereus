import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// One operator, one password. The browser gets a signed HttpOnly session cookie;
// the console gets a short-lived token that Convex verifies with the same secret.
// Both are "<expMs>.<hexSig>", signed over "<scope>:<expMs>" so one can't stand in for the other.
export const SESSION_COOKIE = "outreach_session";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const CONVEX_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export type TokenScope = "session" | "convex";

const TOKEN = /^(\d{13})\.([0-9a-f]{64})$/;

function sign(secret: string, scope: TokenScope, expiresAt: number) {
  return createHmac("sha256", secret)
    .update(`${scope}:${expiresAt}`)
    .digest("hex");
}

export function signToken(
  secret: string,
  scope: TokenScope,
  expiresAt: number
): string {
  return `${expiresAt}.${sign(secret, scope, expiresAt)}`;
}

export function verifyToken(
  token: string | undefined,
  secret: string | undefined,
  scope: TokenScope,
  now = Date.now()
): boolean {
  const match = token ? TOKEN.exec(token) : null;
  if (!(match && secret)) {
    return false;
  }
  const expiresAt = Number(match[1]);
  const expected = Buffer.from(sign(secret, scope, expiresAt));
  const received = Buffer.from(match[2]);
  return timingSafeEqual(received, expected) && now < expiresAt;
}

// Hashing first gives equal-length buffers, so the comparison never leaks the password's length.
export function passwordsMatch(input: string, expected: string): boolean {
  if (!expected) {
    return false;
  }
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

export function authConfigured(): boolean {
  return Boolean(
    process.env.OUTREACH_PASSWORD && process.env.OUTREACH_AUTH_SECRET
  );
}

export function verifyPassword(input: string): boolean {
  return passwordsMatch(input, process.env.OUTREACH_PASSWORD ?? "");
}

export function hasValidSession(cookie: string | undefined): boolean {
  return verifyToken(cookie, process.env.OUTREACH_AUTH_SECRET, "session");
}

function mint(scope: TokenScope, ttl: number) {
  const secret = process.env.OUTREACH_AUTH_SECRET;
  if (!secret) {
    throw new Error("OUTREACH_AUTH_SECRET is not set");
  }
  const expiresAt = Date.now() + ttl;
  return { expiresAt, token: signToken(secret, scope, expiresAt) };
}

export function mintSession() {
  return mint("session", SESSION_TTL_MS);
}

export function mintConvexToken(): string {
  return mint("convex", CONVEX_TOKEN_TTL_MS).token;
}

export const sessionCookieOptions = {
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;
