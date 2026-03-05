"use client";

import { useRef, useState, useEffect } from "react";
import InputForm from "@/components/InputForm";
import AnalysisResultView from "@/components/AnalysisResult";
import { ProposalForm, ProposalResult } from "@/components/ProposalDraft";
import PlanSettings from "@/components/PlanSettings";
import { getPlans, type Plan } from "@/lib/plans";
import type { FormInput, AnalysisResult } from "@/lib/types";

const THEME_KEY = "churn_radar_theme";

export default function Home() {
  const [dark, setDark] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [showPlanSettings, setShowPlanSettings] = useState(false);
  const [formInput, setFormInput] = useState<FormInput | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [proposal, setProposal] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [formHeight, setFormHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    setPlans(getPlans());
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  };

  useEffect(() => {
    if (!analysis || !formRef.current) return;
    setFormHeight(formRef.current.offsetHeight);
  }, [analysis]);

  const handleAnalyze = async (input: FormInput) => {
    setFormInput(input);
    setAnalysis(null);
    setProposal(null);
    setError(null);
    setAnalyzing(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, plans }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnalysis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "分析中にエラーが発生しました");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateProposal = async (purpose: string) => {
    if (!formInput || !analysis) return;
    setProposal(null);
    setError(null);
    setGenerating(true);

    try {
      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: formInput, analysis, purpose, plans }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProposal(data.proposal);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "提案文の生成中にエラーが発生しました"
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-center gap-3 mb-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">ChurnRadar</h1>
          <button
            onClick={() => setShowPlanSettings(true)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl"
            title="プラン設定"
          >
            &#9881;
          </button>
          <button
            onClick={toggleDark}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl"
            title="テーマ切替"
          >
            {dark ? "\u2600" : "\u263E"}
          </button>
        </div>
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-6">
          顧客のチャーンリスクを分析し、提案文を自動生成します
        </p>

        <div className={`flex flex-col lg:flex-row gap-6 ${!analysis ? "max-w-2xl mx-auto" : ""}`}>
          <div className={`${analysis ? "lg:w-1/2" : "w-full"} space-y-6`}>
            <div ref={formRef} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <InputForm plans={plans} onSubmit={handleAnalyze} loading={analyzing} />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg p-4 text-sm">
                {error}
              </div>
            )}

            {analysis && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <ProposalForm
                  onGenerate={handleGenerateProposal}
                  loading={generating}
                />
              </div>
            )}
          </div>

          {analysis && (
            <div className="lg:w-1/2 lg:sticky lg:top-10 lg:self-start space-y-6">
              <AnalysisResultView result={analysis} maxHeight={formHeight} />

              {proposal && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <ProposalResult analysis={analysis} proposal={proposal} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showPlanSettings && (
        <PlanSettings
          plans={plans}
          onUpdate={setPlans}
          onClose={() => setShowPlanSettings(false)}
        />
      )}
    </div>
  );
}
