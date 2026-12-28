import { describe, expect, it, vi } from "vitest";
import { api, ApiError } from "@/lib/api";
import { getGreeting } from "@/lib/greeting";
import { formatInr, formatLakh, formatNumber } from "@/lib/format";
import { DEFAULT_APPLICATION, scoreLabel } from "@/lib/loan";
import { groupSchedule } from "@/lib/schedule";

const rows = (months: number) =>
  Array.from({ length: months }, (_, index) => ({ month: index + 1, openingBalance: 0, emi: 110, principal: 100, interest: 10, closingBalance: 0 }));

describe("formatting", () => {
  it("uses Indian digit grouping", () => {
    expect(formatNumber(1000000)).toBe("10,00,000");
    expect(formatInr(33214.31)).toBe("₹33,214");
  });

  it("writes large amounts in lakh", () => {
    expect(formatLakh(1000000)).toBe("₹10 lakh");
    expect(formatLakh(50000)).toBe("₹50,000");
  });

  it.each([[750, "Excellent"], [749, "Good"], [650, "Fair"], [649, "Needs work"]])("labels score %i as %s", (score, label) => {
    expect(scoreLabel(score)).toBe(label);
  });
});

describe("groupSchedule", () => {
  it("keeps months for short loans", () => {
    expect(groupSchedule(rows(24)).unit).toBe("Month");
  });

  it("adds up years for long loans, including a partial last year", () => {
    const { unit, data } = groupSchedule(rows(30));
    expect(unit).toBe("Year");
    expect(data.map((item) => item.principal)).toEqual([1200, 1200, 600]);
  });
});

describe("api client", () => {
  it("returns the data of a successful response", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ success: true, data: { decision: "APPROVED" } })));
    await expect(api.checkEligibility(DEFAULT_APPLICATION)).resolves.toEqual({ decision: "APPROVED" });
  });

  it("turns a failed response into an ApiError with the field", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: false, message: "Bad score", field: "creditScore" }), { status: 422 }),
    );
    await expect(api.checkEligibility(DEFAULT_APPLICATION)).rejects.toMatchObject({ message: "Bad score", status: 422, field: "creditScore" });
  });

  it("explains network failures in plain words", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    await expect(api.checkEligibility(DEFAULT_APPLICATION)).rejects.toBeInstanceOf(ApiError);
  });
});

describe("getGreeting", () => {
  it.each([
    [5, "Good morning"],
    [11, "Good morning"],
    [12, "Good afternoon"],
    [16, "Good afternoon"],
    [17, "Good evening"],
    [2, "Good evening"],
  ])("at %i:00 says %s", (hour, title) => {
    expect(getGreeting(new Date(2026, 0, 1, hour)).title).toBe(title);
  });
});
