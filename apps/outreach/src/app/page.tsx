import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OutreachConsole } from "@/components/console/outreach-console.tsx";
import {
  hasValidSession,
  mintConvexToken,
  SESSION_COOKIE,
} from "@/lib/auth.ts";

// The proxy already gates this route; check again so a misconfigured matcher can't leak data.
export default async function Home() {
  if (!hasValidSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    redirect("/login");
  }
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    return (
      <main className="inline-message">
        NEXT_PUBLIC_CONVEX_URL isn’t set, so there’s nothing to load.
      </main>
    );
  }
  return (
    <OutreachConsole convexToken={mintConvexToken()} convexUrl={convexUrl} />
  );
}
