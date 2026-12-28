"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatInr } from "@/lib/format";
import { groupSchedule } from "@/lib/schedule";
import type { ScheduleRow } from "@/lib/types";
import { Card } from "./ui";

const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

export default function BreakdownChart({ schedule }: Readonly<{ schedule: ScheduleRow[] }>) {
  const { unit, data } = groupSchedule(schedule);

  return (
    <Card>
      <h2 className="text-lg font-bold">Where your money goes</h2>
      <p className="text-sm text-muted">
        Loan repaid and interest paid, {unit === "Year" ? "year by year" : "month by month"}, over the full period.
      </p>
      <div className="mt-4 h-72 w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 4 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={12} stroke="var(--muted)" />
            <YAxis tickFormatter={(value: number) => compact.format(value)} tickLine={false} axisLine={false} width={48} stroke="var(--muted)" />
            <Tooltip
              formatter={(value) => formatInr(Number(value))}
              contentStyle={{ background: "var(--surface)", borderColor: "var(--border)", borderRadius: 12 }}
              itemStyle={{ color: "var(--foreground)" }}
              cursor={{ fill: "var(--border)", opacity: 0.4 }}
            />
            <Legend formatter={(value) => <span style={{ color: "var(--foreground)" }}>{value}</span>} />
            <Bar dataKey="principal" name="Loan repaid" stackId="total" fill="var(--chart-principal)" stroke="var(--surface)" strokeWidth={1} maxBarSize={48} />
            <Bar dataKey="interest" name="Interest" stackId="total" fill="var(--chart-interest)" stroke="var(--surface)" strokeWidth={1} radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
