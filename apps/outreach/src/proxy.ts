import { type NextRequest, NextResponse } from "next/server";
import { hasValidSession, SESSION_COOKIE } from "@/lib/auth.ts";

const PUBLIC = new Set([
  "/login",
  "/api/auth/login",
  "/api/health",
  "/api/seo/sync",
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    PUBLIC.has(pathname) ||
    hasValidSession(request.cookies.get(SESSION_COOKIE)?.value)
  ) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(
    new URL(pathname === "/seo" ? "/login?next=seo" : "/login", request.url)
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
