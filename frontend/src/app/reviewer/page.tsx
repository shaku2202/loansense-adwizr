"use client";

import ApplicationList from "@/components/ApplicationList";
import { api } from "@/lib/api";

export default function ReviewerPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Reviewer dashboard</h1>
        <p className="text-muted">All saved applications. Visible to the reviewer account only.</p>
      </div>
      <ApplicationList load={api.allApplications} emptyText="No applications have been saved yet." />
    </div>
  );
}
