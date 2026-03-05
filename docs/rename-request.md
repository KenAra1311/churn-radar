# プロダクト名の変更

## 変更内容

| 変更前 | 変更後 |
|---|---|
| ChurnRadar | 解約予兆 |

---

## 対象箇所

以下のすべてのファイルで `ChurnRadar` を `解約予兆` に置き換えてください。

| ファイル | 箇所 |
|---|---|
| `app/layout.tsx` | `<title>` タグ・メタ情報 |
| `app/page.tsx` | ヘッダー・見出しなどの表示テキスト |
| `components/InputForm.tsx` | フォームのタイトル・ラベル |
| `components/AnalysisResult.tsx` | 結果画面のタイトル |
| `components/ProposalDraft.tsx` | 提案文画面のタイトル |
| `lib/exporter.ts` | ダウンロードファイル名 |
| `README.md` | プロダクト名の記載箇所すべて |

---

## ファイル名・ディレクトリ名は変更不要

- ディレクトリ名 `churn-radar/` はそのまま維持
- ファイル名の変更も不要
- あくまでUI上・ドキュメント上の**表示テキストのみ**変更
