"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import type { Application, Explanation, Tip } from "@/lib/types";
import { Card, Skeleton } from "./ui";

interface Props {
  application: Application;
  tips: Tip[];
}

/** Loads after the decision. If the request fails, the rule engine's tips are still shown. */
export default function ExplanationCard({ application, tips }: Readonly<Props>) {
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api
      .explain(application, controller.signal)
      .then(setExplanation)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [application, attempt]);

  const retry = () => {
    setExplanation(null);
    setFailed(false);
    setAttempt((current) => current + 1);
  };

  const loading = !explanation && !failed;

  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Sparkles className="size-5 text-brand-600" aria-hidden /> What this means for you
      </h2>
      <div className="mt-3" aria-live="polite">
        {loading && (
          <div className="space-y-2" aria-label="Writing your explanation">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {failed && <p className="text-muted">The written explanation is not available right now. Your tips are below.</p>}
        {explanation && <p className="leading-relaxed">{explanation.summary}</p>}
      </div>

      {!loading && tips.length > 0 && (
        <>
          <h3 className="mt-6 flex items-center gap-2 font-bold">
            <Lightbulb className="size-5 text-amber-500" aria-hidden /> Ways to improve
          </h3>
          <ol className="mt-3 space-y-3">
            {tips.map((tip, index) => (
              <li key={tip.type} className="rounded-2xl bg-background p-4">
                <p className="font-semibold">{tip.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{explanation?.tips[index] ?? tip.detail}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      {explanation && (
        <p className="mt-4 text-xs text-muted">
          {explanation.source === "AI" ? "Written by AI using your numbers." : "Standard explanation using your numbers."}
        </p>
      )}
      {(failed || explanation?.source === "TEMPLATE") && (
        <button type="button" className="mt-1 min-h-11 text-sm font-bold text-accent" onClick={retry}>
          Try the AI explanation again
        </button>
      )}
    </Card>
  );
}
