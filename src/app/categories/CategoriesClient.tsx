"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type TransactionType = "INCOME" | "EXPENSE";

interface CategoryDTO {
  id: string;
  name: string;
  color: string;
  type: TransactionType;
  transactionCount: number;
}

const DEFAULT_COLOR = "#6b7280";

export function CategoriesClient({ initialCategories }: { initialCategories: CategoryDTO[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const income = initialCategories.filter((c) => c.type === "INCOME");
  const expense = initialCategories.filter((c) => c.type === "EXPENSE");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("カテゴリ名を入力してください");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), type, color }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(typeof body?.error === "string" ? body.error : "追加に失敗しました");
        return;
      }
      setName("");
      setColor(DEFAULT_COLOR);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(c: CategoryDTO) {
    if (c.transactionCount > 0) {
      alert("このカテゴリを使用している取引があるため削除できません");
      return;
    }
    if (!confirm(`「${c.name}」を削除しますか？`)) return;
    const res = await fetch(`/api/categories/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      alert("削除に失敗しました");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4">
        <label className="text-sm">
          種別
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="mt-1 block rounded-md border px-3 py-2"
          >
            <option value="EXPENSE">支出</option>
            <option value="INCOME">収入</option>
          </select>
        </label>
        <label className="text-sm">
          カテゴリ名
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block rounded-md border px-3 py-2"
            placeholder="例: 食費"
          />
        </label>
        <label className="text-sm">
          色
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="mt-1 block h-10 w-14 rounded-md border p-1"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          追加する
        </button>
        {error && <p className="basis-full text-sm text-rose-600">{error}</p>}
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CategoryList title="収入カテゴリ" categories={income} onDelete={handleDelete} />
        <CategoryList title="支出カテゴリ" categories={expense} onDelete={handleDelete} />
      </div>
    </div>
  );
}

function CategoryList({
  title,
  categories,
  onDelete,
}: {
  title: string;
  categories: CategoryDTO[];
  onDelete: (c: CategoryDTO) => void;
}) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {categories.length === 0 ? (
        <p className="text-sm text-gray-400">カテゴリがありません</p>
      ) : (
        <ul className="divide-y">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2 text-sm">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
                <span className="text-gray-400">({c.transactionCount}件)</span>
              </span>
              <button type="button" onClick={() => onDelete(c)} className="text-rose-600 hover:underline">
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
