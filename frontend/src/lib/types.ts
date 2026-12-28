export type EmploymentType = "SALARIED" | "SELF_EMPLOYED";
export type Decision = "APPROVED" | "CONDITIONALLY_APPROVED" | "UNDER_REVIEW" | "DECLINED";

export interface Application {
  monthlyIncome: number;
  existingEmi: number;
  creditScore: number;
  employmentType: EmploymentType;
  loanAmount: number;
  tenureMonths: number;
}

export interface ScheduleRow {
  month: number;
  openingBalance: number;
  emi: number;
  principal: number;
  interest: number;
  closingBalance: number;
}

export interface Offer {
  approvedAmount: number;
  annualRate: number;
  tenureMonths: number;
  emi: number;
  totalInterest: number;
  totalRepayment: number;
  schedule: ScheduleRow[];
}

export interface Tip {
  type: string;
  title: string;
  detail: string;
}

export interface Eligibility {
  decision: Decision;
  reason: string;
  reasonCode: string;
  creditTier: string;
  foirPercent: number;
  currentFoirPercent: number;
  foirLimitPercent: number;
  maxAffordableEmi: number;
  maxEligibleAmount: number;
  requested: { annualRate: number; emi: number; totalInterest: number; totalRepayment: number } | null;
  offer: Offer | null;
  tips: Tip[];
  documents: string[];
  advisory: string;
}

export interface Explanation {
  summary: string;
  tips: string[];
  source: "AI" | "TEMPLATE";
}

export interface Comparison {
  first: Eligibility;
  second: Eligibility;
  cheaper: "first" | "second" | null;
}

export interface SavedApplication extends Application {
  applicationId: string;
  decision: Decision;
  annualRate: number | null;
  emi: number | null;
  foirPercent: number;
  createdAt: string;
  applicantName?: string;
}

export interface Session {
  token: string;
  user: { name: string; email: string; role: "USER" | "REVIEWER" };
}
