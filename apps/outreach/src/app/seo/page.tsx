import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasValidSession, SESSION_COOKIE } from "@/lib/auth.ts";
import audit from "./audit.json" with { type: "json" };
import { Dashboard } from "./dashboard.tsx";
import { report } from "./report.ts";

export const metadata = { title: "SEO · Outreach" };
export default async function SeoPage() {
  if (!hasValidSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    redirect("/login?next=seo");
  }
  return (
    <Dashboard checked={audit.at} data={await report()} sites={audit.sites} />
  );
}
