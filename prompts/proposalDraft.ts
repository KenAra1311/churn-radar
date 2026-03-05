import type { FormInput, AnalysisResult } from "@/lib/types";
import type { Plan } from "@/lib/plans";

export const buildProposalPrompt = (
  input: FormInput,
  analysis: AnalysisResult,
  purpose: string,
  plans: Plan[]
) => `
あなたはSaaS企業のカスタマーサクセス担当者です。
以下の顧客情報と分析結果をもとに、提案メールの文章を作成してください。

## 顧客情報
- 業種: ${input.industry}
- 会員数: ${input.memberCount}名
- 契約プラン: ${input.plan?.name ?? "不明"}
- チャーンリスク: ${analysis.riskLevel}
- リスク理由: ${analysis.reasons.join("、")}

## 提案の目的
${purpose}

## 全プラン情報（上位プラン提案の参考に）
${JSON.stringify(plans, null, 2)}

## 出力形式
件名と本文をセットで出力してください。
押しつけがましくなく、顧客の課題に寄り添うトーンで。
`;
