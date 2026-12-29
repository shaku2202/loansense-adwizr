"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LiveEstimate from "@/components/LiveEstimate";
import { LoanRequestFields, ProfileFields } from "@/components/LoanFields";
import ResultView from "@/components/ResultView";
import { Button, Card, ErrorNote } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { DEFAULT_APPLICATION } from "@/lib/loan";
import { useStoredState } from "@/lib/storage";
import type { Application, Eligibility } from "@/lib/types";

const PROFILE_FIELDS = ["monthlyIncome", "existingEmi", "creditScore", "employmentType", "coApplicant"];

// Raise the version when the shape of a result changes, so older saved results are ignored.
const RESULT_KEY = "loansense.result.v2";

interface Submission {
  application: Application;
  result: Eligibility;
}

export default function ApplyPage() {
  const [stored, setForm] = useStoredState<Application>("loansense.form", DEFAULT_APPLICATION);
  // A form saved before a field existed still gets its default.
  const form = useMemo(() => ({ ...DEFAULT_APPLICATION, ...stored }), [stored]);
  const [submission, setSubmission] = useStoredState<Submission | null>(RESULT_KEY, null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const change = (next: Application) => {
    setForm(next);
    setError(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (step === 0) {
      setStep(1);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await api.checkEligibility(form);
      setSubmission({ application: form, result });
      window.scrollTo({ top: 0 });
    } catch (failure) {
      const apiError = failure as ApiError;
      setError(apiError);
      if (apiError.field && PROFILE_FIELDS.includes(apiError.field.split(".")[0])) setStep(0);
    } finally {
      setLoading(false);
    }
  };

  if (submission) {
    return <ResultView {...submission} onEdit={() => setSubmission(null)} />;
  }

  const fieldErrors = error?.field ? { [error.field]: error.message } : {};

  return (
    <div className="mx-auto grid max-w-xl items-start gap-8 lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div>
      <p className="text-sm font-bold text-accent">Step {step + 1} of 2</p>
      <h1 className="mt-1 text-3xl font-extrabold">{step === 0 ? "About you" : "Your loan"}</h1>
      <div className="mt-3 flex gap-2" aria-hidden>
        {[0, 1].map((index) => (
          <span key={index} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-brand-600" : "bg-border"}`} />
        ))}
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <Card>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
              {step === 0 ? <ProfileFields value={form} onChange={change} errors={fieldErrors} /> : <LoanRequestFields value={form} onChange={change} errors={fieldErrors} />}
            </motion.div>
          </AnimatePresence>
        </Card>
        {error && <ErrorNote>{error.message}</ErrorNote>}
        <div className="sticky bottom-0 flex gap-3 bg-background/90 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:static md:bg-transparent">
          {step === 1 && (
            <Button variant="secondary" onClick={() => setStep(0)}>
              <ArrowLeft className="size-4" aria-hidden /> Back
            </Button>
          )}
          <Button type="submit" className="flex-1" loading={loading}>
            {step === 0 ? "Continue" : "See my result"}
            {!loading && <ArrowRight className="size-4" aria-hidden />}
          </Button>
        </div>
      </form>
      </div>
      <LiveEstimate application={form} />
    </div>
  );
}
