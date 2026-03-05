"use client";

import { useState } from "react";
import type { Plan } from "@/lib/plans";
import { savePlans, DEFAULT_PLANS } from "@/lib/plans";

type Props = {
  plans: Plan[];
  onUpdate: (plans: Plan[]) => void;
  onClose: () => void;
};

type EditingPlan = {
  id: string;
  name: string;
  price: string;
  features: string[];
};

function toEditing(plan: Plan): EditingPlan {
  return {
    id: plan.id,
    name: plan.name,
    price: plan.price !== null ? String(plan.price) : "",
    features: [...plan.features],
  };
}

function fromEditing(e: EditingPlan, existingStorage?: string): Plan {
  return {
    id: e.id,
    name: e.name,
    price: e.price !== "" ? Number(e.price) : null,
    storage: existingStorage ?? "",
    features: e.features,
  };
}

function PlanForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: EditingPlan;
  onSave: (plan: EditingPlan) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<EditingPlan>(initial);
  const [featureInput, setFeatureInput] = useState("");

  const inputClass =
    "w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  const addFeature = () => {
    const val = featureInput.trim();
    if (!val) return;
    setForm({ ...form, features: [...form.features, val] });
    setFeatureInput("");
  };

  const removeFeature = (i: number) => {
    setForm({ ...form, features: form.features.filter((_, idx) => idx !== i) });
  };

  return (
    <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 space-y-3 bg-gray-50 dark:bg-gray-700">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">プラン名 *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">月額（円）</label>
          <input
            type="number"
            min={0}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="空欄 = 要問合せ"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">主な機能</label>
        <div className="flex flex-wrap gap-1 mb-2">
          {form.features.map((f, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 text-xs px-2 py-1 rounded-full"
            >
              {f}
              <button
                type="button"
                onClick={() => removeFeature(i)}
                className="hover:text-blue-600 dark:hover:text-blue-200"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={featureInput}
            onChange={(e) => setFeatureInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addFeature();
              }
            }}
            placeholder="機能を入力して Enter..."
            className={inputClass}
          />
          <button
            type="button"
            onClick={addFeature}
            className="px-3 py-2 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 shrink-0"
          >
            追加
          </button>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-1.5 text-sm border border-gray-300 dark:border-gray-500 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={() => {
            if (!form.name.trim()) return;
            onSave(form);
          }}
          className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          保存
        </button>
      </div>
    </div>
  );
}

export default function PlanSettings({ plans, onUpdate, onClose }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const handleSave = (edited: EditingPlan) => {
    const existing = plans.find((p) => p.id === edited.id);
    const updated = plans.map((p) =>
      p.id === edited.id ? fromEditing(edited, existing?.storage) : p
    );
    savePlans(updated);
    onUpdate(updated);
    setEditingId(null);
  };

  const handleAdd = (edited: EditingPlan) => {
    const newPlan = fromEditing({ ...edited, id: crypto.randomUUID() });
    const updated = [...plans, newPlan];
    savePlans(updated);
    onUpdate(updated);
    setAdding(false);
  };

  const handleDelete = (id: string) => {
    const updated = plans.filter((p) => p.id !== id);
    savePlans(updated);
    onUpdate(updated);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">プラン設定</h2>
            <button
              onClick={() => {
                savePlans(DEFAULT_PLANS);
                onUpdate(DEFAULT_PLANS);
                setEditingId(null);
                setAdding(false);
              }}
              className="text-xs text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-500 rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              デフォルトに戻す
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl"
          >
            &times;
          </button>
        </div>

        <div className="space-y-3">
          {plans.map((plan) =>
            editingId === plan.id ? (
              <PlanForm
                key={plan.id}
                initial={toEditing(plan)}
                onSave={handleSave}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div
                key={plan.id}
                className="flex items-center justify-between border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-gray-800 dark:text-gray-100">
                      {plan.name}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {plan.price !== null
                        ? `¥${plan.price.toLocaleString()}/月`
                        : "要問合せ"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {plan.features.map((f, i) => (
                      <span
                        key={i}
                        className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 ml-3 shrink-0">
                  <button
                    onClick={() => setEditingId(plan.id)}
                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => handleDelete(plan.id)}
                    className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    削除
                  </button>
                </div>
              </div>
            )
          )}

          {adding ? (
            <PlanForm
              initial={{ id: "", name: "", price: "", features: [] }}
              onSave={handleAdd}
              onCancel={() => setAdding(false)}
            />
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg py-3 text-sm text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              + プランを追加
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
