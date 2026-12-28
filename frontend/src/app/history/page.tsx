"use client";

import ApplicationList from "@/components/ApplicationList";
import { api } from "@/lib/api";

export default function HistoryPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Your saved checks</h1>
      <ApplicationList load={api.history} emptyText="Nothing saved yet. Check a loan and press Save to history." />
    </div>
  );
}
