import type { Application, Decision } from "./types";

/** Input ranges shown in the UI. The backend validates the same limits and has the final say. */
export const LIMITS = {
  monthlyIncome: { min: 1000, max: 10000000, sliderMax: 500000, step: 1000 },
  existingEmi: { min: 0, max: 10000000, sliderMax: 200000, step: 500 },
  creditScore: { min: 300, max: 900, sliderMax: 900, step: 1 },
  loanAmount: { min: 50000, max: 5000000, sliderMax: 5000000, step: 10000 },
  tenureMonths: { min: 6, max: 84, sliderMax: 84, step: 1 },
} as const;

export const DEFAULT_APPLICATION: Application = {
  monthlyIncome: 60000,
  existingEmi: 6000,
  creditScore: 720,
  employmentType: "SALARIED",
  loanAmount: 500000,
  tenureMonths: 36,
};

/** `badge` is for light surfaces, `onInk` for the dark headline panel. */
export const DECISION_STYLE: Record<Decision, { label: string; badge: string; onInk: string }> = {
  APPROVED: {
    label: "Approved",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    onInk: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/40",
  },
  CONDITIONALLY_APPROVED: {
    label: "Conditionally approved",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    onInk: "bg-sky-400/15 text-sky-300 ring-sky-400/40",
  },
  UNDER_REVIEW: {
    label: "Needs a manual check",
    badge: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
    onInk: "bg-amber-400/15 text-amber-300 ring-amber-400/40",
  },
  DECLINED: {
    label: "Not approved yet",
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    onInk: "bg-rose-400/15 text-rose-300 ring-rose-400/40",
  },
};

export const scoreLabel = (score: number) => {
  if (score >= 750) return "Excellent";
  if (score >= 700) return "Good";
  if (score >= 650) return "Fair";
  return "Needs work";
};
