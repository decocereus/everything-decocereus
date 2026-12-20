import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form.tsx";
import { Mark } from "@/components/ui/icons.tsx";
import { hasValidSession, SESSION_COOKIE } from "@/lib/auth.ts";

export default async function LoginPage() {
  if (hasValidSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    redirect("/");
  }
  return (
    <main className="login">
      <div className="login-card">
        <Mark size={42} />
        <h1 className="login-title">Unlock Outreach</h1>
        <p className="login-sub">Decocereus private workspace</p>
        <LoginForm />
      </div>
    </main>
  );
}
