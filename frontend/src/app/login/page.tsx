"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, ErrorNote } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

const ALLOWED_NEXT = ["/", "/apply", "/compare", "/history", "/reviewer"];
const BENEFITS = [
  "A clear decision with your monthly EMI and total cost",
  "A plain-English explanation using your own numbers",
  "Specific steps to improve your chances",
];
const FIELD_CLASS = "mt-1 min-h-12 w-full rounded-2xl border border-border bg-background px-4 text-base outline-none focus:ring-2 focus:ring-brand-500";

export default function LoginPage() {
  const router = useRouter();
  const [, setSession] = useSession();
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setLoading(true);
    setError("");
    try {
      const session = isSignup ? await api.signup({ name: String(data.get("name")), email, password }) : await api.login({ email, password });
      setSession(session);
      // Only known pages are accepted, so the link cannot redirect elsewhere.
      const next = new URLSearchParams(window.location.search).get("next");
      const fallback = session.user.role === "REVIEWER" ? "/reviewer" : "/";
      router.replace(next && ALLOWED_NEXT.includes(next) ? next : fallback);
    } catch (failure) {
      setError((failure as Error).message);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-md items-center gap-8 lg:max-w-5xl lg:grid-cols-2 lg:py-10">
      <section className="panel-ink hidden rounded-[2rem] p-10 shadow-2xl lg:block">
        <p className="text-sm font-bold text-brand-300">LoanSense by Adwizr</p>
        <p className="mt-4 text-4xl leading-tight font-extrabold">Know your loan chances before you apply</p>
        <ul className="mt-8 space-y-4 text-white/85">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-300" aria-hidden /> {benefit}
            </li>
          ))}
        </ul>
      </section>
      <div>
      <h1 className="text-3xl font-extrabold">{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-muted">Log in or create an account to continue. Use sample details.</p>
      <Card className="mt-5">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-background p-1">
          {[false, true].map((signup) => (
            <button
              key={String(signup)}
              type="button"
              aria-pressed={isSignup === signup}
              className={`min-h-11 rounded-xl text-sm font-bold transition ${isSignup === signup ? "bg-surface shadow" : "text-muted"}`}
              onClick={() => {
                setIsSignup(signup);
                setError("");
              }}
            >
              {signup ? "Create account" : "I have an account"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4" noValidate>
          {isSignup && (
            <label className="block font-semibold">
              Name
              <input name="name" autoComplete="name" className={FIELD_CLASS} />
            </label>
          )}
          <label className="block font-semibold">
            Email
            <input name="email" type="email" autoComplete="email" className={FIELD_CLASS} />
          </label>
          <label className="block font-semibold">
            Password
            <input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} className={FIELD_CLASS} />
            {isSignup && <span className="mt-1 block text-sm font-normal text-muted">At least 8 characters with a letter and a number.</span>}
          </label>
          {error && <ErrorNote>{error}</ErrorNote>}
          {error && !isSignup && <p className="text-sm text-muted">New here? Choose &quot;Create account&quot; above first.</p>}
          <Button type="submit" className="w-full" loading={loading}>{isSignup ? "Sign up" : "Log in"}</Button>
        </form>
      </Card>
      </div>
    </div>
  );
}
