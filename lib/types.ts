import type { Plan } from "./plans";

export type FormInput = {
  daysUntilRenewal: number;
  adminLoginRateChange: number;
  memberLoginRateChange?: number;
  supportCount: number;
  industry: string;
  memberCount: number;
  plan: Plan | null;
  uploadCount?: number;
  lastLoginDate?: string;
  contractYears?: number;
  memo: string;
};

export type AnalysisResult = {
  riskLevel: "高" | "中" | "低";
  reasons: string[];
  actions: string[];
};
