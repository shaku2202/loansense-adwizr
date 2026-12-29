"use client";

import { useEffect, useState } from "react";
import { formatInr, formatLakh } from "@/lib/format";
import { DECISION_STYLE, LOAN_TYPES } from "@/lib/loan";
import type { SavedApplication } from "@/lib/types";
import { Card, ErrorNote, Skeleton } from "./ui";

interface Props {
  load: () => Promise<SavedApplication[]>;
  emptyText: string;
}

export default function ApplicationList({ load, emptyText }: Readonly<Props>) {
  const [items, setItems] = useState<SavedApplication[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setItems(data))
      .catch((failure: Error) => active && setError(failure.message));
    return () => {
      active = false;
    };
  }, [load]);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <Skeleton className="h-32 w-full" />;
  if (items.length === 0) return <Card><p className="text-muted">{emptyText}</p></Card>;

  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.applicationId}>
          <Card className="h-full">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${DECISION_STYLE[item.decision].badge}`}>{DECISION_STYLE[item.decision].label}</span>
            <p className="mt-3 text-2xl font-extrabold">{formatLakh(item.loanAmount)}</p>
            <p className="text-sm font-bold">
              {LOAN_TYPES[item.loanType ?? "PERSONAL"].label}
              {item.coApplicant ? " with co-applicant" : ""}
            </p>
            <p className="text-sm text-muted">
              {item.tenureMonths} months{item.annualRate ? ` at ${item.annualRate}%` : ""}
              {item.emi ? `, EMI ${formatInr(item.emi)}` : ""}
            </p>
            <p className="mt-2 text-sm">
              Income {formatInr(item.monthlyIncome)}, score {item.creditScore}, {item.foirPercent}% of income to EMIs
            </p>
            <p className="mt-3 text-xs text-muted">
              {item.applicantName ? `${item.applicantName}, ` : ""}
              {new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
