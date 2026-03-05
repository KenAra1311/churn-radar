"use client";

import type { AnalysisResult as AnalysisResultType } from "@/lib/types";

type Props = {
  result: AnalysisResultType;
  maxHeight?: number;
};

const riskColors = {
  高: "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700",
  中: "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-700",
  低: "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700",
};

const riskBadgeColors = {
  高: "bg-red-600",
  中: "bg-yellow-500",
  低: "bg-green-600",
};

export default function AnalysisResult({ result, maxHeight }: Props) {
  return (
    <div
      className={`border rounded-lg p-5 overflow-y-auto ${riskColors[result.riskLevel]}`}
      style={maxHeight ? { maxHeight } : undefined}
    >
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-lg font-bold">チャーンリスク分析結果</h2>
        <span
          className={`text-white text-sm font-bold px-3 py-1 rounded-full ${riskBadgeColors[result.riskLevel]}`}
        >
          リスク: {result.riskLevel}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="font-semibold mb-1">リスク理由</h3>
          <ul className="list-disc list-inside space-y-1">
            {result.reasons.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-1">推奨アクション</h3>
          <ul className="list-disc list-inside space-y-1">
            {result.actions.map((action, i) => (
              <li key={i}>{action}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
