"use client";

import Link from "next/link";
import { ArrowRight, Calculator, History, Scale } from "lucide-react";
import ApplicationList from "@/components/ApplicationList";
import { api } from "@/lib/api";
import { getGreeting } from "@/lib/greeting";
import { useSession } from "@/lib/session";

const ACTIONS = [
  { href: "/apply", icon: Calculator, title: "Check a loan", text: "See the decision, your EMI and how to improve." },
  { href: "/compare", icon: Scale, title: "Compare two loans", text: "Put two options side by side." },
  { href: "/history", icon: History, title: "Saved checks", text: "Look back at what you saved." },
];

const BANDS = [
  { score: "750 and above", result: "Approved", rate: "10.5%", dot: "bg-emerald-500" },
  { score: "700 to 749", result: "Conditionally approved", rate: "12%", dot: "bg-sky-500" },
  { score: "650 to 699", result: "Manual check", rate: "14%", dot: "bg-amber-500" },
  { score: "Below 650", result: "Not approved", rate: "No offer", dot: "bg-rose-500" },
];

const loadRecent = async () => (await api.history()).slice(0, 3);

export default function HomePage() {
  const [session] = useSession();
  if (!session) return null;

  const now = new Date();
  const greeting = getGreeting(now);

  return (
    <div className="space-y-10">
      <section className="panel-ink rounded-[2rem] p-6 shadow-xl sm:p-10">
        <p className="text-sm font-bold text-brand-300">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-2 text-3xl font-extrabold break-words sm:text-5xl">
          {greeting.title}, {session.user.name.split(" ")[0]}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-white/80">{greeting.message}</p>
        <p className="mt-1 text-sm text-white/60">Signed in as {session.user.email}</p>
        <Link href="/apply" className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-8 text-lg font-bold text-ink transition hover:bg-brand-300 sm:w-auto">
          Check my eligibility <ArrowRight className="size-5" aria-hidden />
        </Link>
      </section>

      <ul className="grid gap-4 md:grid-cols-3">
        {ACTIONS.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link href={href} className="block h-full rounded-3xl border border-border bg-surface p-6 shadow-sm transition hover:border-brand-500">
              <span className="inline-block rounded-2xl bg-brand-500/15 p-3 text-accent">
                <Icon className="size-6" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-bold">{title}</h2>
              <p className="mt-1 text-muted">{text}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="mb-4 text-2xl font-extrabold">Your recent checks</h2>
        <ApplicationList load={loadRecent} emptyText="Nothing saved yet. Check a loan and press Save to history." />
      </section>

      <section className="rounded-[2rem] border border-border bg-surface p-6 sm:p-10">
        <h2 className="text-2xl font-extrabold">What your credit score means</h2>
        <p className="mt-2 text-muted">Your EMIs must also stay within 50% of your monthly income.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BANDS.map((band) => (
            <li key={band.score} className="rounded-2xl bg-background p-4">
              <p className="flex items-center gap-2 text-sm font-bold">
                <span className={`size-2.5 rounded-full ${band.dot}`} aria-hidden /> {band.score}
              </p>
              <p className="mt-3 text-2xl font-extrabold">{band.rate}</p>
              <p className="text-sm text-muted">{band.result}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
