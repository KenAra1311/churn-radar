# ChurnRadar 初期プロンプト

---

以下の仕様で `ChurnRadar` というWebアプリを Next.js で作成してください。

---

## アプリ概要

SaaS企業の営業・CSが、顧客のチャーン（解約）リスクを分析し、
リスクに応じた提案文を自動生成できるツールです。
ログイン不要・DB保存なし・1画面完結で動作します。

---

## 技術スタック

- **フレームワーク**: Next.js 14（App Router）
- **スタイリング**: Tailwind CSS
- **AI**: Gemini API（`@google/generative-ai`）
- **PDF出力**: jsPDF
- **言語**: TypeScript

---

## ディレクトリ構成

```
churn-radar/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
│       ├── analyze/route.ts
│       └── proposal/route.ts
├── components/
│   ├── InputForm.tsx
│   ├── AnalysisResult.tsx
│   └── ProposalDraft.tsx
├── lib/
│   ├── gemini.ts
│   ├── plans.ts
│   └── exporter.ts
├── prompts/
│   ├── churnAnalysis.ts
│   └── proposalDraft.ts
├── .env.local
└── README.md
```

---

## 入力フォーム仕様（InputForm.tsx）

以下の項目を持つフォームを作成してください。

### 必須項目
| 項目 | UI | 備考 |
|---|---|---|
| 契約更新まであと何日 | 数値入力 | 例: 45 |
| 先月比ログイン率 | 数値入力（%） | 例: -40 |
| 直近サポート問い合わせ件数 | 数値入力 | 例: 5 |
| 業種 | テキスト入力 | 例: 不動産、教育、HR |
| 会員数 | 数値入力 | 例: 120 |
| 契約プラン | セレクトボックス | 下記プランマスタから選択 |

### 任意項目
| 項目 | UI | 備考 |
|---|---|---|
| 契約プラン | セレクトボックス | 下記プランマスタから選択 |
| フリーメモ | テキストエリア | 定性情報の補足 |

---

## プランマスタ（lib/plans.ts）

```ts
export const PLANS = [
  {
    name: "基本",
    price: 9800,
    storage: "25GB",
    features: ["動画管理", "ユーザー管理", "視聴分析機能", "コメント機能"],
  },
  {
    name: "プロ",
    price: 19800,
    storage: "75GB",
    features: ["基本プランの全機能", "サブスク・販売機能", "承認機能", "アンケート機能"],
  },
  {
    name: "ビジネス",
    price: 39800,
    storage: "150GB",
    features: ["プロプランの全機能", "リアルタイム配信", "カスタムID認証", "テスト機能"],
  },
  {
    name: "エンタープライズ",
    price: null,
    storage: "300GB〜",
    features: ["ビジネスプランの全機能", "iOS/Androidアプリ", "オリジナル修了証", "優先サポート"],
  },
];
```

---

## チャーン分析 API（app/api/analyze/route.ts）

- 入力フォームの値を受け取り、Gemini API に渡して分析結果を返す
- プロンプトは `prompts/churnAnalysis.ts` から読み込む
- レスポンスはJSON形式で以下を返す

```ts
{
  riskLevel: "高" | "中" | "低",
  reasons: string[],      // 最大3件
  actions: string[],      // 推奨アクション 最大3件
}
```

---

## チャーン分析プロンプト（prompts/churnAnalysis.ts）

```ts
export const buildChurnPrompt = (input: FormInput) => `
あなたはSaaS企業のカスタマーサクセス専門家です。
以下の顧客情報をもとに、チャーン（解約）リスクを分析してください。

## 顧客情報
- 業種: ${input.industry}
- 会員数: ${input.memberCount}名
- 契約更新まで: ${input.daysUntilRenewal}日
- 先月比ログイン率: ${input.loginRateChange}%
- 直近サポート問い合わせ件数: ${input.supportCount}件
- 契約プラン: ${input.plan?.name ?? "不明"}
  - 主な機能: ${input.plan?.features.join("、") ?? "不明"}
${input.memo ? `- 備考: ${input.memo}` : ""}

## 出力形式（JSON）
{
  "riskLevel": "高" | "中" | "低",
  "reasons": ["理由1", "理由2", "理由3"],
  "actions": ["推奨アクション1", "推奨アクション2", "推奨アクション3"]
}

JSONのみ返してください。前置きや説明は不要です。
`;
```

---

## 提案文 API（app/api/proposal/route.ts）

- チャーン分析結果 + 提案目的を受け取り、提案文を生成して返す
- プロンプトは `prompts/proposalDraft.ts` から読み込む
- レスポンスは `{ proposal: string }` のJSON

---

## 提案文プロンプト（prompts/proposalDraft.ts）

```ts
export const buildProposalPrompt = (input: FormInput, analysis: AnalysisResult, purpose: string) => `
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
${JSON.stringify(PLANS, null, 2)}

## 出力形式
件名と本文をセットで出力してください。
押しつけがましくなく、顧客の課題に寄り添うトーンで。
`;
```

---

## 提案目的の選択肢（ProposalDraft.tsx）

以下をラジオボタンで表示し、「その他」選択時のみテキスト入力欄を表示する

- 活用促進の打診
- 更新前フォロー
- 上位プランの案内
- 導入支援の提案
- その他（自由入力）

---

## 画面フロー（page.tsx）

```
1. InputForm を表示
2. 「分析する」ボタン押下 → /api/analyze を呼び出し
3. AnalysisResult にリスクスコア・理由・推奨アクションを表示
4. 「提案文を作る」ボタンが出現
5. 提案目的を選択 → /api/proposal を呼び出し
6. ProposalDraft に提案文を表示
7. 「テキストでDL」「PDFでDL」ボタンで出力
```

---

## ダウンロード仕様（lib/exporter.ts）

- **テキスト**: 分析結果＋提案文をまとめた `.txt` をダウンロード
- **PDF**: jsPDF を使って同内容を `.pdf` でダウンロード
- ファイル名: `churn-radar-report.txt` / `churn-radar-report.pdf`

---

## 環境変数（.env.local）

```
GEMINI_API_KEY=your_api_key_here
```

---

## その他

- エラー時はフォームの下に日本語でエラーメッセージを表示
- ローディング中はボタンをdisabledにしてスピナーを表示
- レスポンシブ対応不要（PCのみで可）
