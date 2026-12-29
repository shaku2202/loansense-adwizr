import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ApplyPage from "@/app/apply/page";
import { api } from "@/lib/api";

// The shape saved by the version before loan types existed.
const oldSubmission = {
  application: { monthlyIncome: 60000, existingEmi: 6000, creditScore: 720, employmentType: "SALARIED", loanAmount: 500000, tenureMonths: 36 },
  result: { decision: "CONDITIONALLY_APPROVED", reason: "Old", offer: null, requested: null, tips: [], documents: [] },
};

describe("a tab that was open before an update", () => {
  it("shows the form again instead of crashing on the old saved result", async () => {
    vi.spyOn(api, "checkEligibility").mockRejectedValue(new Error("offline"));
    window.sessionStorage.setItem("loansense.result", JSON.stringify(oldSubmission));
    render(<ApplyPage />);
    expect(await screen.findByRole("heading", { name: "About you" })).toBeInTheDocument();
  });
});
