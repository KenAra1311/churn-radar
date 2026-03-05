export type Plan = {
  id: string;
  name: string;
  price: number | null;
  storage: string;
  features: string[];
};

const STORAGE_KEY = "churn_radar_plans";

export const DEFAULT_PLANS: Plan[] = [
  { id: "1", name: "基本", price: 9800, storage: "25GB",
    features: ["動画管理", "ユーザー管理", "視聴分析機能", "コメント機能"] },
  { id: "2", name: "プロ", price: 19800, storage: "75GB",
    features: ["基本プランの全機能", "サブスク・販売機能", "承認機能", "アンケート機能"] },
  { id: "3", name: "ビジネス", price: 39800, storage: "150GB",
    features: ["プロプランの全機能", "リアルタイム配信", "カスタムID認証", "テスト機能"] },
  { id: "4", name: "エンタープライズ", price: null, storage: "300GB〜",
    features: ["ビジネスプランの全機能", "iOS/Androidアプリ", "オリジナル修了証", "優先サポート"] },
];

export function getPlans(): Plan[] {
  if (typeof window === "undefined") return DEFAULT_PLANS;
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : DEFAULT_PLANS;
}

export function savePlans(plans: Plan[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}
