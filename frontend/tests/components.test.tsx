import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ApplyPage from "@/app/apply/page";
import ExplanationCard from "@/components/ExplanationCard";
import FoirMeter from "@/components/FoirMeter";
import ScheduleTable from "@/components/ScheduleTable";
import ScoreGauge, { gaugeFraction } from "@/components/ScoreGauge";
import { api, ApiError } from "@/lib/api";
import { DEFAULT_APPLICATION } from "@/lib/loan";
import type { Eligibility } from "@/lib/types";

const tips = [{ type: "REDUCE_AMOUNT", title: "Ask for less", detail: "Rule engine tip" }];
const schedule = Array.from({ length: 36 }, (_, index) => ({ month: index + 1, openingBalance: 1000, emi: 110, principal: 100, interest: 10, closingBalance: 900 }));
const result = { foirPercent: 65.4, currentFoirPercent: 10, foirLimitPercent: 50, requested: { annualRate: 12, emi: 1, totalInterest: 1 } } as Eligibility;

describe("ApplyPage", () => {
  it("goes to the loan step and back", async () => {
    render(<ApplyPage />);
    await userEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByLabelText("How much do you need?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(await screen.findByLabelText("Monthly income")).toBeInTheDocument();
  });

  it("shows the server message next to the field and returns to its step", async () => {
    vi.spyOn(api, "checkEligibility").mockRejectedValue(new ApiError("Monthly income is too low.", 422, "monthlyIncome"));
    render(<ApplyPage />);
    await userEvent.click(screen.getByRole("button", { name: /continue/i }));
    await userEvent.click(await screen.findByRole("button", { name: /see my result/i }));
    await waitFor(() => expect(screen.getByLabelText("Monthly income")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getAllByText("Monthly income is too low.").length).toBeGreaterThan(0);
  });

  it("opens help text on tap", async () => {
    render(<ApplyPage />);
    await userEvent.click(screen.getByRole("button", { name: "What is Credit score?" }));
    expect(screen.getByText(/from 300 to 900/)).toBeInTheDocument();
  });
});

describe("ExplanationCard", () => {
  it("shows the written explanation and its tips", async () => {
    vi.spyOn(api, "explain").mockResolvedValue({ summary: "Plain summary", tips: ["Friendly tip"], source: "AI" });
    render(<ExplanationCard application={DEFAULT_APPLICATION} tips={tips} />);
    expect(await screen.findByText("Plain summary")).toBeInTheDocument();
    expect(screen.getByText("Friendly tip")).toBeInTheDocument();
  });

  it("still shows the rule engine tips when the request fails", async () => {
    vi.spyOn(api, "explain").mockRejectedValue(new Error("down"));
    render(<ExplanationCard application={DEFAULT_APPLICATION} tips={tips} />);
    expect(await screen.findByText("Rule engine tip")).toBeInTheDocument();
  });
});

describe("ExplanationCard retry", () => {
  it("asks again after a standard explanation", async () => {
    const explain = vi
      .spyOn(api, "explain")
      .mockResolvedValueOnce({ summary: "Template summary", tips: ["Tip"], source: "TEMPLATE" })
      .mockResolvedValueOnce({ summary: "AI summary", tips: ["Tip"], source: "AI" });
    render(<ExplanationCard application={DEFAULT_APPLICATION} tips={tips} />);
    await userEvent.click(await screen.findByRole("button", { name: "Try the AI explanation again" }));
    expect(await screen.findByText("AI summary")).toBeInTheDocument();
    expect(explain).toHaveBeenCalledTimes(2);
  });
});

describe("FoirMeter", () => {
  it("says when the share is above the limit", () => {
    render(<FoirMeter result={result} />);
    expect(screen.getByText("Above the limit")).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "65.4");
  });
});

describe("ScheduleTable", () => {
  it("shows 12 months first and all months on request", async () => {
    render(<ScheduleTable schedule={schedule} />);
    expect(screen.getAllByRole("row")).toHaveLength(13);
    await userEvent.click(screen.getByRole("button", { name: "Show all 36 months" }));
    expect(screen.getAllByRole("row")).toHaveLength(37);
  });
});

describe("ScoreGauge", () => {
  it.each([[300, 0], [650, 0.25], [700, 0.5], [750, 0.75], [900, 1], [720, 0.6]])("puts score %i at %f of the dial", (score, fraction) => {
    expect(gaugeFraction(score)).toBeCloseTo(fraction);
  });

  it("describes the score for screen readers", () => {
    render(<ScoreGauge score={720} />);
    expect(screen.getByRole("img", { name: "Credit score 720 out of 900, Good" })).toBeInTheDocument();
  });
});
