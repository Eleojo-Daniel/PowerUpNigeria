export type Coverage = { name: string; quantity: number; essential: boolean };
export type QuoteLine = { description: string; amount: number };

export type SystemOption = {
  id: "full" | "budget" | "starter";
  title: string;
  inverterW: number;
  batteryWh: number;
  pvW: number;
  totalNgn: number;
  lines: QuoteLine[];
  covered: Coverage[];
  notCovered: Coverage[];
  backupHours: [number, number]; // estimated range
  customDesignNeeded: boolean;
};

export type BudgetStatus = "no_budget" | "covers_full" | "below_full" | "below_minimum";

export type Recommendation = {
  assessmentId: string;
  algorithmVersion: string;
  generatedAt: string;
  budgetStatus: BudgetStatus;
  budgetMax: number | null;
  smallestPackageNgn: number;
  full: SystemOption;
  budget: SystemOption | null;
  startingPackage: SystemOption | null; // shown when the budget is below the smallest package
  assumptions: string[];
  warnings: string[];
};

export type VerificationRequest = {
  assessmentId: string;
  optionId: "full" | "budget" | "starter";
  consentGiven: true;
  customer?: { fullName: string; email: string; phone?: string }; // shared only because the customer consented
  requestedAt: string;
  status: "awaiting_installer";
};