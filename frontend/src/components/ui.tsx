"use client";

import { useId, useState } from "react";
import { HelpCircle, Loader2 } from "lucide-react";

export function Card({ children, className = "" }: Readonly<{ children: React.ReactNode; className?: string }>) {
  return (
    <section className={`rounded-3xl border border-border bg-surface p-5 shadow-sm shadow-black/5 sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary"; loading?: boolean };

export function Button({ variant = "primary", loading = false, className = "", children, disabled, ...props }: ButtonProps) {
  const style =
    variant === "primary"
      ? "bg-brand-700 text-white shadow-lg shadow-brand-700/25 hover:bg-brand-800"
      : "border border-border bg-surface text-foreground hover:border-brand-500";
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 font-semibold transition disabled:opacity-60 ${style} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Help text that opens on tap as well as with the keyboard, so phones can use it. */
export function InfoTip({ label, children }: Readonly<{ label: string; children: React.ReactNode }>) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="inline">
      <button
        type="button"
        className="-my-3 inline-flex size-11 items-center justify-center align-middle text-muted hover:text-brand-600"
        aria-label={`What is ${label}?`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <HelpCircle className="size-4" aria-hidden />
      </button>
      {open && (
        <span id={id} className="mt-1 mb-2 block rounded-xl bg-brand-500/10 p-3 text-sm font-normal text-foreground">
          {children}
        </span>
      )}
    </span>
  );
}

export function ErrorNote({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <p role="alert" className="rounded-2xl bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
      {children}
    </p>
  );
}

export function Skeleton({ className = "" }: Readonly<{ className?: string }>) {
  return <div className={`animate-pulse rounded-xl bg-border ${className}`} />;
}
