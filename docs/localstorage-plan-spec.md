# プラン管理機能（LocalStorage）設計

## 概要
ハードコードしていたプランマスタを、ユーザーが自由に登録・編集できるようにする。
データはLocalStorageに保存し、分析時にGeminiへ渡す。

---

## 基本方針
- ログイン不要・DB保存なし（LocalStorage のみ）
- 初回起動時はデフォルトプランをプリセットとして表示
- プランはCRUD（追加・編集・削除）可能

---

## LocalStorageのデータ構造

```ts
// key: "churn_radar_plans"
type Plan = {
  id: string;        // crypto.randomUUID()
  name: string;      // 例: "プロ"
  price: number | null; // 月額・null は要問い合わせ
  storage: string;   // 例: "75GB"
  features: string[]; // 例: ["サブスク・販売機能", "承認機能"]
};
```

---

## UI設計（プラン設定画面）

```
⚙️ プラン設定
┌─────────────────────────────────────┐
│ プラン名  月額(円)  容量  主な機能        │
│ 基本     9,800    25GB  動画管理… [編集][削除] │
│ プロ     19,800   75GB  サブスク… [編集][削除] │
│ ビジネス  39,800  150GB  リアルタイム… [編集][削除] │
│                                     │
│ [+ プランを追加]                      │
└─────────────────────────────────────┘
```

- メイン画面の右上に「⚙️ プラン設定」ボタンを配置
- クリックでモーダルを開く
- モーダル外クリック or「閉じる」ボタンで閉じる

## 機能入力UI（タグ入力式）

プラン追加・編集モーダル内の「主な機能」欄はタグ入力式にする。

```
主な機能
┌─────────────────────────────────────┐
│ [動画管理 ×] [ユーザー管理 ×] [視聴分析 ×] │
│ 機能を入力して Enter...              │
└─────────────────────────────────────┘
```

- テキストを入力して `Enter` でタグ追加
- タグの `×` ボタンで削除
- ライブラリは使わず Vanilla な実装で（時間節約）

---


分析API呼び出し時に、LocalStorageのプラン一覧を添付する。

```ts
// lib/plans.ts
export const getPlans = (): Plan[] => {
  const stored = localStorage.getItem("churn_radar_plans");
  return stored ? JSON.parse(stored) : DEFAULT_PLANS;
};
```

```ts
// prompts/churnAnalysis.ts
const plans = getPlans();

`## 全プラン情報
${JSON.stringify(plans, null, 2)}

顧客の契約プランと比較し、上位プランの訴求が可能か判断してください。`
```

---

## デフォルトプリセット（初回のみ）

初回起動時にLocalStorageが空であれば、以下を自動セット。

```ts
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
```

---

## 追加・変更するファイル

| ファイル | 内容 |
|---|---|
| `lib/plans.ts` | getPlans / savePlans / DEFAULT_PLANS |
| `components/PlanSettings.tsx` | プラン一覧・追加・編集・削除UI |
| `app/page.tsx` | プラン設定ボタンの追加 |
| `prompts/churnAnalysis.ts` | プラン情報をLocalStorageから取得して渡す |
| `prompts/proposalDraft.ts` | 同上 |
