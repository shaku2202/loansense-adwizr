"use client";

import { useId } from "react";
import { formatNumber } from "@/lib/format";
import { InfoTip } from "./ui";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  sliderMax: number;
  step: number;
  prefix?: string;
  suffix?: string;
  hint?: React.ReactNode;
  help?: React.ReactNode;
  error?: string;
}

/** A typed number input paired with a slider. */
export default function NumberField({ label, value, onChange, min, max, sliderMax, step, prefix, suffix, hint, help, error }: Readonly<Props>) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div>
      <div className="mb-2">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {help && <InfoTip label={label}>{help}</InfoTip>}
      </div>
      <div
        className={`flex min-h-12 items-center gap-2 rounded-2xl border bg-background px-4 focus-within:ring-2 focus-within:ring-brand-500 ${error ? "border-rose-500" : "border-border"}`}
      >
        {prefix && <span className="text-muted">{prefix}</span>}
        <input
          id={id}
          className="w-full min-w-0 bg-transparent text-lg font-semibold outline-none"
          inputMode="numeric"
          autoComplete="off"
          value={value === 0 ? "0" : value ? formatNumber(value) : ""}
          onChange={(event) => onChange(Number(event.target.value.split(".")[0].replace(/\D/g, "").slice(0, 9)))}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
        />
        {suffix && <span className="shrink-0 text-sm text-muted">{suffix}</span>}
      </div>
      <input
        type="range"
        min={min}
        max={sliderMax}
        step={step}
        value={Math.min(Math.max(value, min), sliderMax)}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={`${label} slider`}
        aria-valuemax={max}
      />
      <p id={messageId} className={`text-sm ${error ? "font-medium text-rose-600 dark:text-rose-400" : "text-muted"}`}>
        {error ?? hint}
      </p>
    </div>
  );
}
