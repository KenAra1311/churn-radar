"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";
import { downloadText, downloadPdf } from "@/lib/exporter";

const PURPOSE_OPTIONS = [
  "活用促進の打診",
  "更新前フォロー",
  "上位プランの案内",
  "導入支援の提案",
  "その他",
] as const;

type FormProps = {
  onGenerate: (purpose: string) => void;
  loading: boolean;
};

export function ProposalForm({ onGenerate, loading }: FormProps) {
  const [purpose, setPurpose] = useState<string>(PURPOSE_OPTIONS[0]);
  const [customPurpose, setCustomPurpose] = useState("");

  const handleGenerate = () => {
    const finalPurpose = purpose === "その他" ? customPurpose : purpose;
    if (!finalPurpose.trim()) return;
    onGenerate(finalPurpose);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">提案文の生成</h2>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">提案の目的</p>
        {PURPOSE_OPTIONS.map((option) => (
          <label key={option} className="flex items-center gap-2">
            <input
              type="radio"
              name="purpose"
              value={option}
              checked={purpose === option}
              onChange={(e) => setPurpose(e.target.value)}
              className="text-blue-600"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">{option}</span>
          </label>
        ))}
        {purpose === "その他" && (
          <input
            type="text"
            value={customPurpose}
            onChange={(e) => setCustomPurpose(e.target.value)}
            placeholder="提案の目的を入力してください"
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        )}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || (purpose === "その他" && !customPurpose.trim())}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading && (
          <svg
            className="animate-spin h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {loading ? "生成中..." : "提案文を作る"}
      </button>
    </div>
  );
}

type ResultProps = {
  analysis: AnalysisResult;
  proposal: string;
};

export function ProposalResult({ analysis, proposal }: ResultProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">提案文</h2>
      <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4">
        <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans">
          {proposal}
        </pre>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => downloadText(analysis, proposal)}
          className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
        >
          テキストでDL
        </button>
        <button
          onClick={() => downloadPdf(analysis, proposal)}
          className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
        >
          PDFでDL
        </button>
      </div>
    </div>
  );
}
