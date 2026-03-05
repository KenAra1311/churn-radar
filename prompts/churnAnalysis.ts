import type { FormInput } from "@/lib/types";
import type { Plan } from "@/lib/plans";

export const buildChurnPrompt = (input: FormInput, plans: Plan[]) => `
あなたはSaaS企業のカスタマーサクセス専門家です。
以下の顧客情報をもとに、チャーン（解約）リスクを分析してください。

## 顧客情報
- 業種: ${input.industry}
- 会員数: ${input.memberCount}名
- 契約更新まで: ${input.daysUntilRenewal}日
- 管理者の先月比ログイン率: ${input.adminLoginRateChange}%
${input.memberLoginRateChange !== undefined ? `- 会員の先月比ログイン率: ${input.memberLoginRateChange}%` : ""}
- 直近サポート問い合わせ件数: ${input.supportCount}件
- 契約プラン: ${input.plan?.name ?? "不明"}
  - 主な機能: ${input.plan?.features.join("、") ?? "不明"}
${input.uploadCount !== undefined ? `- 動画アップロード数（先月）: ${input.uploadCount}本` : ""}
${input.lastLoginDate ? `- 最終ログイン日: ${input.lastLoginDate}` : ""}
${input.contractYears !== undefined ? `- 契約継続年数: ${input.contractYears}年` : ""}
${input.memo ? `- 備考: ${input.memo}` : ""}

## リスク判断の観点

### ログイン率
- 管理者・会員ともに低下 → 組織全体で離脱傾向、チャーンリスク高
- 管理者は上昇・会員は低下 → 管理者は努力しているが現場が使えていない、活用支援が有効
- 管理者は低下・会員は上昇 → 担当者交代の可能性、関係再構築が必要
- 管理者・会員ともに上昇 → 活性化傾向、リスク低

### その他
- 動画アップロード数が少ない → サービスの活用が止まっている、チャーンリスク上昇
- 最終ログイン日が古い → 直近の離脱を示す強いシグナル
- 契約継続年数が長い → 解約時のダメージが大きい、一方で関係構築済みで引き止めやすい

## 全プラン情報
${JSON.stringify(plans, null, 2)}

顧客の契約プランと比較し、上位プランの訴求が可能か判断してください。

## 出力形式（JSON）
{
  "riskLevel": "高" | "中" | "低",
  "reasons": ["理由1", "理由2", "理由3"],
  "actions": ["推奨アクション1", "推奨アクション2", "推奨アクション3"]
}

JSONのみ返してください。前置きや説明は不要です。
`;
