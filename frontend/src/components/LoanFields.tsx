"use client";

import { useId } from "react";
import { formatLakh } from "@/lib/format";
import { LIMITS, scoreLabel } from "@/lib/loan";
import type { Application, EmploymentType } from "@/lib/types";
import NumberField from "./NumberField";

export interface FieldsProps {
  value: Application;
  onChange: (value: Application) => void;
  errors?: Partial<Record<keyof Application, string>>;
}

const EMPLOYMENT: { value: EmploymentType; label: string }[] = [
  { value: "SALARIED", label: "Salaried" },
  { value: "SELF_EMPLOYED", label: "Self-employed" },
];

const useSetter = ({ value, onChange }: FieldsProps) =>
  function set<K extends keyof Application>(key: K) {
    return (next: Application[K]) => onChange({ ...value, [key]: next });
  };

export function ProfileFields(props: Readonly<FieldsProps>) {
  const { value, errors = {} } = props;
  const set = useSetter(props);
  // Each form on a page needs its own radio group.
  const groupName = useId();
  return (
    <div className="space-y-5">
      <NumberField label="Monthly income" prefix="₹" {...LIMITS.monthlyIncome} value={value.monthlyIncome} onChange={set("monthlyIncome")} error={errors.monthlyIncome} hint="What you take home each month" />
      <NumberField label="EMIs you already pay" prefix="₹" suffix="per month" {...LIMITS.existingEmi} value={value.existingEmi} onChange={set("existingEmi")} error={errors.existingEmi} help="An EMI is the fixed amount you pay every month on a loan, such as a car or personal loan." hint="Enter 0 if you have none" />
      <NumberField label="Credit score" {...LIMITS.creditScore} value={value.creditScore} onChange={set("creditScore")} error={errors.creditScore} help="A number from 300 to 900 that shows how well you have repaid before. You can see it free on the CIBIL or Experian websites." hint={scoreLabel(value.creditScore)} />
      <fieldset>
        <legend className="mb-2 font-semibold">How do you earn?</legend>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-background p-1">
          {EMPLOYMENT.map((option) => (
            <label key={option.value} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition has-focus-visible:ring-2 has-focus-visible:ring-brand-500 ${value.employmentType === option.value ? "bg-surface shadow" : "text-muted"}`}>
              <input type="radio" name={groupName} className="sr-only" checked={value.employmentType === option.value} onChange={() => set("employmentType")(option.value)} />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function LoanRequestFields(props: Readonly<FieldsProps>) {
  const { value, errors = {} } = props;
  const set = useSetter(props);
  return (
    <div className="space-y-5">
      <NumberField label="How much do you need?" prefix="₹" {...LIMITS.loanAmount} value={value.loanAmount} onChange={set("loanAmount")} error={errors.loanAmount} hint={formatLakh(value.loanAmount)} />
      <NumberField label="Time to repay" suffix="months" {...LIMITS.tenureMonths} value={value.tenureMonths} onChange={set("tenureMonths")} error={errors.tenureMonths} help="A longer time means a smaller monthly payment but more interest overall." hint={`${Number((value.tenureMonths / 12).toFixed(1))} years`} />
    </div>
  );
}
