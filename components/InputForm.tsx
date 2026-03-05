"use client";

import { useState } from "react";
import type { Plan } from "@/lib/plans";
import type { FormInput } from "@/lib/types";

type Props = {
  plans: Plan[];
  onSubmit: (input: FormInput) => void;
  loading: boolean;
};

export default function InputForm({ plans, onSubmit, loading }: Props) {
  const [daysUntilRenewal, setDaysUntilRenewal] = useState("");
  const [adminLoginRateChange, setAdminLoginRateChange] = useState("");
  const [memberLoginRateChange, setMemberLoginRateChange] = useState("");
  const [supportCount, setSupportCount] = useState("");
  const [industry, setIndustry] = useState("");
  const [memberCount, setMemberCount] = useState("");
  const [planIndex, setPlanIndex] = useState<string>("");
  const [uploadCount, setUploadCount] = useState("");
  const [lastLoginDate, setLastLoginDate] = useState("");
  const [contractYears, setContractYears] = useState("");
  const [memo, setMemo] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const plan: Plan | null =
      planIndex !== "" ? plans[Number(planIndex)] : null;
    onSubmit({
      daysUntilRenewal: Number(daysUntilRenewal),
      adminLoginRateChange: Number(adminLoginRateChange),
      ...(memberLoginRateChange !== "" && {
        memberLoginRateChange: Number(memberLoginRateChange),
      }),
      supportCount: Number(supportCount),
      industry,
      memberCount: Number(memberCount),
      plan: plan as Plan | null,
      ...(uploadCount !== "" && { uploadCount: Number(uploadCount) }),
      ...(lastLoginDate !== "" && { lastLoginDate }),
      ...(contractYears !== "" && { contractYears: Number(contractYears) }),
      memo,
    });
  };

  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  const inputClass =
    "w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">顧客情報入力</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            契約更新まであと何日 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            value={daysUntilRenewal}
            onChange={(e) => setDaysUntilRenewal(e.target.value)}
            placeholder="例: 45"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            管理者の先月比ログイン率 (%) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            value={adminLoginRateChange}
            onChange={(e) => setAdminLoginRateChange(e.target.value)}
            placeholder="例: -40"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            直近サポート問い合わせ件数 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min={0}
            value={supportCount}
            onChange={(e) => setSupportCount(e.target.value)}
            placeholder="例: 5"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            業種 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="例: 不動産、教育、HR"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            会員数 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min={0}
            value={memberCount}
            onChange={(e) => setMemberCount(e.target.value)}
            placeholder="例: 120"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>契約プラン</label>
          <select
            value={planIndex}
            onChange={(e) => setPlanIndex(e.target.value)}
            className={inputClass}
          >
            <option value="">-- 選択してください --</option>
            {plans.map((plan, i) => (
              <option key={plan.name} value={i}>
                {plan.name}
                {plan.price ? ` (¥${plan.price.toLocaleString()}/月)` : " (要問合せ)"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>会員の先月比ログイン率 (%)</label>
        <input
          type="number"
          value={memberLoginRateChange}
          onChange={(e) => setMemberLoginRateChange(e.target.value)}
          placeholder="例: -20（任意）"
          className={inputClass}
        />
        </div>
        <div>
          <label className={labelClass}>動画アップロード数（先月）</label>
          <input
            type="number"
            min={0}
            value={uploadCount}
            onChange={(e) => setUploadCount(e.target.value)}
            placeholder="例: 3（任意）"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>最終ログイン日</label>
          <input
            type="date"
            value={lastLoginDate}
            onChange={(e) => setLastLoginDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>契約継続年数</label>
          <input
            type="number"
            min={0}
            value={contractYears}
            onChange={(e) => setContractYears(e.target.value)}
            placeholder="例: 2（任意）"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>フリーメモ</label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="定性情報の補足があれば記入してください"
          rows={3}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
        {loading ? "分析中..." : "分析する"}
      </button>
    </form>
  );
}
