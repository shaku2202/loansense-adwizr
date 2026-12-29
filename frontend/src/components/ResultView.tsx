"use client";

import { motion } from "motion/react";
import { ArrowLeft, CheckCircle2, Clock, FileText, ShieldCheck, XCircle } from "lucide-react";
import { formatInr, formatLakh } from "@/lib/format";
import { DECISION_STYLE, LOAN_TYPES } from "@/lib/loan";
import type { Application, Decision, Eligibility } from "@/lib/types";
import BreakdownChart from "./BreakdownChart";
import ExplanationCard from "./ExplanationCard";
import FoirMeter from "./FoirMeter";
import SaveButton from "./SaveButton";
import ScheduleTable from "./ScheduleTable";
import ScoreBand from "./ScoreBand";
import WhatIf from "./WhatIf";
import { Button, Card } from "./ui";

const STATUS_ICON: Record<Decision, typeof CheckCircle2> = {
  APPROVED: CheckCircle2,
  CONDITIONALLY_APPROVED: ShieldCheck,
  UNDER_REVIEW: Clock,
  DECLINED: XCircle,
};

interface Props {
  application: Application;
  result: Eligibility;
  onEdit: () => void;
}

function Stat({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-xl font-bold break-words sm:text-2xl">{value}</dd>
    </div>
  );
}

export default function ResultView({ application, result, onEdit }: Readonly<Props>) {
  const style = DECISION_STYLE[result.decision];
  const { offer, requested } = result;
  const StatusIcon = STATUS_ICON[result.decision];
  const showSuggestion = !offer && result.maxEligibleAmount > 0 && result.maxEligibleAmount < application.loanAmount;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={onEdit}>
          <ArrowLeft className="size-4" aria-hidden /> Change details
        </Button>
        <SaveButton application={application} />
      </div>

      <section className="panel-ink rounded-3xl p-6 shadow-xl sm:p-10">
        <p className="text-sm font-semibold text-brand-300">
          {LOAN_TYPES[result.loanType ?? "PERSONAL"].label}: {formatLakh(application.loanAmount)} over {application.tenureMonths} months
        </p>
        <div className={`mt-4 inline-flex items-center gap-2.5 rounded-full py-2 pr-5 pl-3 ring-1 ${style.onInk}`}>
          <StatusIcon className="size-6" aria-hidden />
          <h1 className="text-xl font-extrabold sm:text-2xl">{style.label}</h1>
        </div>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed sm:text-xl">{result.reason}</p>
        {result.coApplicant && (
          <p className="mt-3 text-sm text-white/80">
            {result.coApplicant.counted
              ? `Includes your co-applicant: combined income ${formatInr(result.coApplicant.combinedIncome)}, combined EMIs ${formatInr(result.coApplicant.combinedEmi)}.`
              : `Your co-applicant is not counted because their credit score is below ${result.coApplicant.minimumScore}.`}
          </p>
        )}
        {result.isCustomRate && (
          <p className="mt-3 text-sm font-semibold text-amber-300">
            Calculated at the rate you chose. The usual rate for your score is {result.standardRate}%.
          </p>
        )}
        {showSuggestion && (
          <p className="mt-5 rounded-2xl border border-brand-500/40 bg-brand-500/10 p-4 font-semibold text-brand-200">
            With your income, you could be eligible for up to {formatInr(result.maxEligibleAmount)} over the same period.
          </p>
        )}
      </section>

      {offer ? (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Stat label={result.decision === "UNDER_REVIEW" ? "Amount under review" : "Approved amount"} value={formatInr(offer.approvedAmount)} />
          <Stat label="Interest per year" value={`${offer.annualRate}%`} />
          <Stat label="Monthly EMI" value={formatInr(offer.emi)} />
          <Stat label="Total interest" value={formatInr(offer.totalInterest)} />
          <Stat label="Total you repay" value={formatInr(offer.totalRepayment)} />
        </dl>
      ) : (
        requested && (
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Stat label="Approved amount" value={formatInr(0)} />
            <Stat label="Interest per year" value={`${requested.annualRate}%`} />
            <Stat label="EMI this loan would need" value={formatInr(requested.emi)} />
            <Stat label="Interest it would cost" value={formatInr(requested.totalInterest)} />
            <Stat label="Total you would repay" value={formatInr(requested.totalRepayment)} />
          </dl>
        )
      )}

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <ExplanationCard key={JSON.stringify(application)} application={application} tips={result.tips} />
        <div className="space-y-5">
          <FoirMeter result={result} />
          <ScoreBand score={application.creditScore} />
          <Card>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <FileText className="size-5 text-brand-600" aria-hidden /> Keep these ready
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
              {result.documents.map((document) => (
                <li key={document}>{document}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">{result.advisory}</p>
          </Card>
        </div>
      </div>

      <WhatIf key={`what-if-${JSON.stringify(application)}`} application={application} />

      {offer && (
        <>
          <BreakdownChart schedule={offer.schedule} />
          <ScheduleTable schedule={offer.schedule} />
        </>
      )}
    </motion.div>
  );
}
