"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { formatInr } from "@/lib/format";
import { DECISION_STYLE, LIMITS } from "@/lib/loan";
import type { Application, Eligibility } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import { Card, ErrorNote } from "./ui";

/** Every change asks the backend again, so the rules live in one place only. */
export default function WhatIf({ application }: Readonly<{ application: Application }>) {
  const [score, setScore] = useState(application.creditScore);
  const [result, setResult] = useState<Eligibility | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api
        .checkEligibility({ ...application, creditScore: score }, controller.signal)
        .then((next) => {
          setResult(next);
          setError("");
        })
        .catch((failure: Error) => {
          if (!controller.signal.aborted) setError(failure.message);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [application, score]);

  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <SlidersHorizontal className="size-5 text-brand-600" aria-hidden /> What if your credit score changed?
      </h2>
      <div className="mt-3">
        <ScoreGauge score={score} />
      </div>
      <label htmlFor="what-if-score" className="mt-2 block text-sm text-muted">Drag to change your credit score</label>
      <input id="what-if-score" type="range" min={LIMITS.creditScore.min} max={LIMITS.creditScore.max} value={score} onChange={(event) => setScore(Number(event.target.value))} />
      {error && <ErrorNote>{error}</ErrorNote>}
      {result && !error && (
        <div className="flex flex-wrap items-center gap-3" aria-live="polite">
          <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${DECISION_STYLE[result.decision].badge}`}>{DECISION_STYLE[result.decision].label}</span>
          <span className="text-sm text-muted">
            {result.requested ? `${result.requested.annualRate}% interest, EMI ${formatInr(result.requested.emi)}` : "No offer at this score"}
          </span>
        </div>
      )}
    </Card>
  );
}
