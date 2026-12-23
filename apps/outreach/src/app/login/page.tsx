import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form.tsx";
import { Figure } from "@/components/ui/figure.tsx";
import { Mark } from "@/components/ui/icons.tsx";
import { hasValidSession, SESSION_COOKIE } from "@/lib/auth.ts";

export default async function LoginPage() {
  if (hasValidSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    redirect("/");
  }
  return (
    <main className="login">
      <div className="login-card">
        <Figure className="login-figure" />
        <h1 className="login-title">
          <Mark size={34} />
          Outreach
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
