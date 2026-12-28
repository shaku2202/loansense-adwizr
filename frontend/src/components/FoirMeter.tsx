import type { Eligibility } from "@/lib/types";
import { Card, InfoTip } from "./ui";

export default function FoirMeter({ result }: Readonly<{ result: Eligibility }>) {
  const { foirPercent, currentFoirPercent, foirLimitPercent, requested } = result;
  const share = requested ? foirPercent : currentFoirPercent;
  const isOver = share > foirLimitPercent;

  return (
    <Card>
      <h2 className="text-lg font-bold">
        Income going to EMIs
        <InfoTip label="income going to EMIs">
          Lenders add all your monthly loan payments and compare them with your income. Here the limit is {foirLimitPercent}%. Banks call this FOIR.
        </InfoTip>
      </h2>
      <p className={`mt-2 text-4xl font-extrabold ${isOver ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
        {share}%
      </p>
      <p className="text-sm font-medium">{isOver ? "Above the limit" : "Within the limit"}</p>
      <div className="relative mt-3 h-3 rounded-full bg-border" role="meter" aria-label="Share of income going to EMIs" aria-valuenow={share} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all ${isOver ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(share, 100)}%` }} />
        <span className="absolute -top-1 h-5 w-0.5 bg-foreground" style={{ left: `${foirLimitPercent}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">
        {requested ? `Includes this loan. Before it: ${currentFoirPercent}%.` : "Your existing EMIs only."} Limit: {foirLimitPercent}%.
      </p>
    </Card>
  );
}
