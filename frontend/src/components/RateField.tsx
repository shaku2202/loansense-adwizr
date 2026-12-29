"use client";

import { useId } from "react";
import { LIMITS, standardRate } from "@/lib/loan";
import { InfoTip } from "./ui";

interface Props {
  score: number;
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
}

/** Interest rate slider. It starts at the rate for the credit score and can be moved to try others. */
export default function RateField({ score, value, onChange, error }: Readonly<Props>) {
  const id = useId();
  const standard = standardRate(score);

  if (standard === null) {
    return (
      <p className="rounded-2xl bg-amber-500/10 p-4 text-sm">No interest rate is offered for a credit score below 650.</p>
    );
  }

  const rate = value ?? standard;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span>
          <label htmlFor={id} className="font-semibold">
            Interest rate
          </label>
          <InfoTip label="interest rate">The yearly charge on the loan. It starts at the usual rate for your credit score. Move it to see how a different offer would look.</InfoTip>
        </span>
        <output htmlFor={id} className="text-2xl font-extrabold tabular-nums">
          {rate}%
        </output>
      </div>
      <input id={id} type="range" {...LIMITS.interestRate} value={rate} onChange={(event) => onChange(Number(event.target.value) === standard ? null : Number(event.target.value))} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className={error ? "font-medium text-rose-600" : "text-muted"}>{error ?? `Usual rate for your score: ${standard}% a year`}</span>
        {value !== null && (
          <button type="button" className="min-h-11 font-bold text-accent" onClick={() => onChange(null)}>
            Use usual rate
          </button>
        )}
      </div>
    </div>
  );
}
