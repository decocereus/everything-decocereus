import { report } from "@/app/seo/report.ts";
import { passwordsMatch } from "@/lib/auth.ts";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (
    !(
      secret &&
      passwordsMatch(
        request.headers.get("Authorization") ?? "",
        `Bearer ${secret}`
      )
    )
  ) {
    return new Response(null, { status: 401 });
  }
  const result = await report();
  const available = result.reports.filter((item) => item.property).length;
  return Response.json(
    { at: result.at, available },
    { headers: { "Cache-Control": "no-store" }, status: available ? 200 : 503 }
  );
}
