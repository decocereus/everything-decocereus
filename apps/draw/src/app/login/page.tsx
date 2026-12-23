import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Figure } from "@/components/figure.tsx";
import { Mark } from "@/components/mark.tsx";
import { checkPassword, createSession, SESSION_COOKIE } from "@/lib/auth.ts";

async function login(formData: FormData) {
  "use server";
  const next = String(formData.get("next") || "/");
  if (!checkPassword(String(formData.get("password") ?? ""))) {
    redirect(`/login?error=1&next=${encodeURIComponent(next)}`);
  }
  const session = await createSession();
  (await cookies()).set(SESSION_COOKIE, session.value, {
    expires: session.expires,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  return (
    <main className="login">
      <Figure />
      <form action={login}>
        <h1>
          <Mark />
          Draw
        </h1>
        <input name="next" type="hidden" value={next ?? "/"} />
        <label htmlFor="password">Password</label>
        <input
          aria-describedby={error ? "login-error" : undefined}
          aria-invalid={error ? true : undefined}
          autoFocus
          className="input"
          id="password"
          name="password"
          required
          type="password"
        />
        {error ? (
          <p className="error" id="login-error" role="alert">
            Wrong password.
          </p>
        ) : null}
        <button className="btn primary" type="submit">
          Sign in
        </button>
      </form>
    </main>
  );
}
