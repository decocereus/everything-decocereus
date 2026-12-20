import { cookies } from "next/headers";
import {
  hasValidSession,
  mintConvexToken,
  SESSION_COOKIE,
} from "@/lib/auth.ts";

// The console swaps its Convex token before the 24h one expires.
export async function GET() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!hasValidSession(session)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(
    { token: mintConvexToken() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
