"use client";

import { useId } from "react";
import { Briefcase, Car, GraduationCap, House, User, UserPlus } from "lucide-react";
import { formatLakh } from "@/lib/format";
import { DEFAULT_CO_APPLICANT, LIMITS, LOAN_TYPES, scoreLabel } from "@/lib/loan";
import type { Application, CoApplicant, EmploymentType, LoanType } from "@/lib/types";
import NumberField from "./NumberField";
import RateField from "./RateField";

export interface FieldsProps {
  value: Application;
  onChange: (value: Application) => void;
  /** Keyed by the field path the backend reports, such as "coApplicant.creditScore". */
  errors?: Record<string, string | undefined>;
}

const EMPLOYMENT: { value: EmploymentType; label: string }[] = [
  { value: "SALARIED", label: "Salaried" },
  { value: "SELF_EMPLOYED", label: "Self-employed" },
];

const useSetter = ({ value, onChange }: FieldsProps) =>
  function set<K extends keyof Application>(key: K) {
    return (next: Application[K]) => onChange({ ...value, [key]: next });
  };

function CoApplicantFields({ value, onChange, errors = {} }: Readonly<FieldsProps>) {
  const partner = value.coApplicant;
  const set = (key: keyof CoApplicant) => (next: number) => onChange({ ...value, coApplicant: { ...(partner ?? DEFAULT_CO_APPLICANT), [key]: next } });

  return (
    <div className="rounded-2xl border border-dashed border-brand-500/60 p-4">
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-semibold">
          <UserPlus className="size-5 text-accent" aria-hidden /> Add a co-applicant
        </span>
        <input type="checkbox" className="size-6 accent-brand-700" checked={Boolean(partner)} onChange={(event) => onChange({ ...value, coApplicant: event.target.checked ? DEFAULT_CO_APPLICANT : null })} />
      </label>
      <p className="text-sm text-muted">A spouse, parent or partner who applies with you. Their income can help you qualify.</p>
      {partner && (
        <div className="mt-4 space-y-5">
          <NumberField label="Co-applicant's monthly income" prefix="₹" {...LIMITS.monthlyIncome} value={partner.monthlyIncome} onChange={set("monthlyIncome")} error={errors["coApplicant.monthlyIncome"]} />
          <NumberField label="Co-applicant's EMIs" prefix="₹" suffix="per month" {...LIMITS.existingEmi} value={partner.existingEmi} onChange={set("existingEmi")} error={errors["coApplicant.existingEmi"]} />
          <NumberField label="Co-applicant's credit score" {...LIMITS.creditScore} value={partner.creditScore} onChange={set("creditScore")} error={errors["coApplicant.creditScore"]} hint={partner.creditScore >= 650 ? scoreLabel(partner.creditScore) : "Below 650, their income will not be counted"} />
        </div>
      )}
    </div>
  );
}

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
      <CoApplicantFields {...props} />
    </div>
  );
}

const LOAN_ICONS: Record<LoanType, typeof User> = {
  PERSONAL: User,
  HOME: House,
  CAR: Car,
  EDUCATION: GraduationCap,
  BUSINESS: Briefcase,
};

const clamp = (value: number, { min, max }: { min: number; max: number }) => Math.min(Math.max(value, min), max);

export function LoanRequestFields(props: Readonly<FieldsProps>) {
  const { value, onChange, errors = {} } = props;
  const set = useSetter(props);
  const groupName = useId();
  const type = LOAN_TYPES[value.loanType];

  // Switching type keeps the amount and tenure inside the new type's range.
  const chooseType = (loanType: LoanType) => {
    const next = LOAN_TYPES[loanType];
    onChange({ ...value, loanType, loanAmount: clamp(value.loanAmount, next.amount), tenureMonths: clamp(value.tenureMonths, next.tenure) });
  };

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 font-semibold">What is the loan for?</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {(Object.keys(LOAN_TYPES) as LoanType[]).map((key) => {
            const Icon = LOAN_ICONS[key];
            return (
              <label key={key} className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-xs font-bold transition has-focus-visible:ring-2 has-focus-visible:ring-brand-500 ${value.loanType === key ? "border-brand-600 bg-brand-500/15 text-accent" : "border-border text-muted"}`}>
                <input type="radio" name={groupName} className="sr-only" checked={value.loanType === key} onChange={() => chooseType(key)} />
                <Icon className="size-5" aria-hidden />
                {LOAN_TYPES[key].short}
              </label>
            );
          })}
        </div>
      </fieldset>
      <NumberField label="How much do you need?" prefix="₹" min={type.amount.min} max={type.amount.max} sliderMax={type.amount.max} step={type.amount.step} value={value.loanAmount} onChange={set("loanAmount")} error={errors.loanAmount} hint={formatLakh(value.loanAmount)} />
      <NumberField label="Time to repay" suffix="months" min={type.tenure.min} max={type.tenure.max} sliderMax={type.tenure.max} step={1} value={value.tenureMonths} onChange={set("tenureMonths")} error={errors.tenureMonths} help="A longer time means a smaller monthly payment but more interest overall." hint={`${Number((value.tenureMonths / 12).toFixed(1))} years`} />
      <RateField score={value.creditScore} value={value.interestRate} onChange={set("interestRate")} error={errors.interestRate} />
    </div>
  );
}
