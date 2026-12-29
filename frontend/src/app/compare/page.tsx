"use client";

import { useState } from "react";
import { LoanRequestFields, ProfileFields } from "@/components/LoanFields";
import { Button, Card, ErrorNote } from "@/components/ui";
import { api } from "@/lib/api";
import { formatInr } from "@/lib/format";
import { DECISION_STYLE, DEFAULT_APPLICATION } from "@/lib/loan";
import { useStoredState } from "@/lib/storage";
import type { Application, Comparison, Eligibility } from "@/lib/types";

const DEFAULT_PAIR = { first: DEFAULT_APPLICATION, second: { ...DEFAULT_APPLICATION, tenureMonths: 60 } };
const KEYS = ["first", "second"] as const;
const TITLES = { first: "Option A", second: "Option B" };

function Summary({ result, cheaper }: Readonly<{ result: Eligibility; cheaper: boolean }>) {
  const figures = result.requested;
  const rows = [
    ["Interest per year", figures ? `${figures.annualRate}%` : "No offer"],
    ["Monthly EMI", figures ? formatInr(figures.emi) : "-"],
    ["Total interest", figures ? formatInr(figures.totalInterest) : "-"],
    ["Income going to EMIs", `${result.foirPercent}%`],
  ];
  return (
    <Card className={cheaper ? "ring-2 ring-emerald-500" : ""}>
      {cheaper && <p className="mb-2 text-sm font-bold text-emerald-600">Costs less interest</p>}
      <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${DECISION_STYLE[result.decision].badge}`}>{DECISION_STYLE[result.decision].label}</span>
      <p className="mt-3 text-sm text-muted">{result.reason}</p>
      <dl className="mt-4 divide-y divide-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5">
            <dt className="text-muted">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default function ComparePage() {
  const [stored, setPair] = useStoredState("loansense.compare", DEFAULT_PAIR);
  const pair = { first: { ...DEFAULT_APPLICATION, ...stored.first }, second: { ...DEFAULT_APPLICATION, ...stored.second } };
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const change = (key: (typeof KEYS)[number]) => (value: Application) => {
    setPair({ ...pair, [key]: value });
    setComparison(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      setComparison(await api.compare(pair.first, pair.second));
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-3xl font-extrabold">Compare two loans</h1>
      <p className="mt-1 text-muted">Change anything on either side and see which works better.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {KEYS.map((key) => (
          <div key={key} className="space-y-5">
            <Card>
              <h2 className="mb-4 text-xl font-bold">{TITLES[key]}</h2>
              <LoanRequestFields value={pair[key]} onChange={change(key)} />
              <details className="mt-4">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Income, EMIs, score and co-applicant</summary>
                <div className="pt-3">
                  <ProfileFields value={pair[key]} onChange={change(key)} />
                </div>
              </details>
            </Card>
            {comparison && <Summary result={comparison[key]} cheaper={comparison.cheaper === key} />}
          </div>
        ))}
      </div>
      {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}
      <Button type="submit" className="mt-5 w-full" loading={loading}>Compare</Button>
    </form>
  );
}
