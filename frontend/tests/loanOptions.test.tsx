import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { LoanRequestFields, ProfileFields } from "@/components/LoanFields";
import { DEFAULT_APPLICATION, standardRate } from "@/lib/loan";
import type { Application } from "@/lib/types";

let latest: Application;
const record = (value: Application) => {
  latest = value;
};

function Harness({ start = DEFAULT_APPLICATION }: Readonly<{ start?: Application }>) {
  const [value, setValue] = useState(start);
  record(value);
  return (
    <>
      <ProfileFields value={value} onChange={setValue} />
      <LoanRequestFields value={value} onChange={setValue} />
    </>
  );
}

describe("standardRate", () => {
  it.each([[750, 10.5], [749, 12], [699, 14], [649, null]])("score %i gives %s", (score, rate) => {
    expect(standardRate(score)).toBe(rate);
  });
});

describe("loan options", () => {
  it("adds and removes a co-applicant", async () => {
    render(<Harness />);
    const toggle = screen.getByRole("checkbox", { name: /add a co-applicant/i });
    await userEvent.click(toggle);
    expect(screen.getByLabelText("Co-applicant's monthly income")).toBeInTheDocument();
    expect(latest.coApplicant).not.toBeNull();
    await userEvent.click(toggle);
    expect(latest.coApplicant).toBeNull();
  });

  it("keeps amount and tenure inside the range of the chosen loan type", async () => {
    render(<Harness start={{ ...DEFAULT_APPLICATION, loanType: "HOME", loanAmount: 30000000, tenureMonths: 240 }} />);
    await userEvent.click(screen.getByRole("radio", { name: "Car" }));
    expect(latest).toMatchObject({ loanType: "CAR", loanAmount: 10000000, tenureMonths: 96 });
  });

  it("offers a way back to the usual rate", async () => {
    render(<Harness start={{ ...DEFAULT_APPLICATION, interestRate: 18 }} />);
    expect(screen.getByText("18%")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Use usual rate" }));
    expect(latest.interestRate).toBeNull();
    expect(screen.getByText("12%")).toBeInTheDocument();
  });
});
