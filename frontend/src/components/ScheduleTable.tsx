"use client";

import { useState } from "react";
import { formatInrExact } from "@/lib/format";
import type { ScheduleRow } from "@/lib/types";
import { Button, Card } from "./ui";

const PREVIEW_MONTHS = 12;
const COLUMNS = ["Month", "Opening balance", "EMI", "Loan repaid", "Interest", "Closing balance"];

export default function ScheduleTable({ schedule }: Readonly<{ schedule: ScheduleRow[] }>) {
  const [showAll, setShowAll] = useState(false);
  const rows = showAll ? schedule : schedule.slice(0, PREVIEW_MONTHS);

  return (
    <Card>
      <h2 className="text-lg font-bold">Repayment plan</h2>
      <p className="text-sm text-muted">
        {showAll ? "Every month of your loan." : `The first ${rows.length} months.`} Each EMI pays some interest and reduces what you owe.
      </p>

      {/* Phones: one expandable card per month. */}
      <ul className="mt-4 space-y-2 md:hidden">
        {rows.map((row) => (
          <li key={row.month}>
            <details className="rounded-2xl bg-background px-4">
              <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-2 text-sm">
                <span className="font-semibold">Month {row.month}</span>
                <span className="text-muted">Left: {formatInrExact(row.closingBalance)}</span>
              </summary>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 pb-3 text-sm">
                <dt className="text-muted">Opening balance</dt>
                <dd className="text-right">{formatInrExact(row.openingBalance)}</dd>
                <dt className="text-muted">EMI</dt>
                <dd className="text-right">{formatInrExact(row.emi)}</dd>
                <dt className="text-muted">Loan repaid</dt>
                <dd className="text-right">{formatInrExact(row.principal)}</dd>
                <dt className="text-muted">Interest</dt>
                <dd className="text-right">{formatInrExact(row.interest)}</dd>
              </dl>
            </details>
          </li>
        ))}
      </ul>

      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full text-right text-sm tabular-nums">
          <thead>
            <tr className="border-b border-border text-muted">
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className="px-2 py-2 font-medium first:text-left">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month} className="border-b border-border/60">
                <th scope="row" className="px-2 py-2.5 text-left font-semibold">{row.month}</th>
                {[row.openingBalance, row.emi, row.principal, row.interest, row.closingBalance].map((value, index) => (
                  <td key={COLUMNS[index + 1]} className="px-2">{formatInrExact(value)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {schedule.length > PREVIEW_MONTHS && (
        <Button variant="secondary" className="mt-4 w-full" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show first 12 months" : `Show all ${schedule.length} months`}
        </Button>
      )}
    </Card>
  );
}
