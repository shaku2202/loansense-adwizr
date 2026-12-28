import type { ScheduleRow } from "./types";

/** Longer loans are shown by year so the chart stays readable on a phone. */
export function groupSchedule(schedule: ScheduleRow[]) {
  const unit = schedule.length > 24 ? "Year" : "Month";
  const size = unit === "Year" ? 12 : 1;
  const data = [];

  for (let start = 0; start < schedule.length; start += size) {
    const rows = schedule.slice(start, start + size);
    data.push({
      label: `${unit} ${start / size + 1}`,
      principal: Math.round(rows.reduce((sum, row) => sum + row.principal, 0) * 100) / 100,
      interest: Math.round(rows.reduce((sum, row) => sum + row.interest, 0) * 100) / 100,
    });
  }
  return { unit, data };
}
