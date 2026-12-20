import { cookies } from "next/headers";
import {
  authConfigured,
  mintSession,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth.ts";

export async function POST(request: Request) {
  if (!authConfigured()) {
    return Response.json(
      { error: "The monitor isn't configured yet." },
      { status: 500 }
    );
  }
  const body: unknown = await request.json().catch(() => null);
  const password =
    typeof body === "object" &&
    body !== null &&
    "password" in body &&
    typeof body.password === "string"
      ? body.password
      : "";
  if (!verifyPassword(password)) {
    return Response.json(
      { error: "Incorrect password. Try again." },
      { status: 401 }
    );
  }
  const session = mintSession();
  (await cookies()).set(SESSION_COOKIE, session.token, {
    ...sessionCookieOptions,
    expires: new Date(session.expiresAt),
  });
  return Response.json({ ok: true });
}
