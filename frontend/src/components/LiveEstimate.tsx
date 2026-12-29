"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { api } from "@/lib/api";
import { formatInr, formatLakh } from "@/lib/format";
import { LOAN_TYPES } from "@/lib/loan";
import type { Application, Eligibility } from "@/lib/types";

/** Desktop side panel. The figures come from the backend rule engine. */
export default function LiveEstimate({ application }: Readonly<{ application: Application }>) {
  const [result, setResult] = useState<Eligibility | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api
        .checkEligibility(application, controller.signal)
        .then(setResult)
        .catch(() => {
          if (!controller.signal.aborted) setResult(null);
        });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [application]);

  const requested = result?.requested;
  const rows = [
    [LOAN_TYPES[application.loanType].label, formatLakh(application.loanAmount)],
    ["Time to repay", `${application.tenureMonths} months`],
    ["Interest per year", requested ? `${requested.annualRate}%` : "-"],
    ["Total interest", requested ? formatInr(requested.totalInterest) : "-"],
  ];

  return (
    <aside className="panel-ink sticky top-24 hidden rounded-3xl p-6 shadow-xl lg:block" aria-label="Live estimate">
      <p className="text-sm font-bold text-brand-300">Live estimate</p>
      <p className="mt-3 text-sm text-white/70">Your monthly EMI would be</p>
      <p className="text-4xl font-extrabold tabular-nums">{requested ? formatInr(requested.emi) : "-"}</p>
      {result && !requested && <p className="mt-2 text-sm text-amber-300">No interest rate is offered below a score of 650.</p>}
      <dl className="mt-5 divide-y divide-white/10 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between py-2.5">
            <dt className="text-white/70">{label}</dt>
            <dd className="font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-center gap-2 text-xs text-white/60">
        <Lock className="size-3.5" aria-hidden /> Nothing is saved unless you choose to save it.
      </p>
    </aside>
  );
}
