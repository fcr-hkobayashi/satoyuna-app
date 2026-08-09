"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatYen } from "@/lib/format";

type TransactionType = "INCOME" | "EXPENSE";

interface CategoryDTO {
  id: string;
  name: string;
  color: string;
  type: TransactionType;
}

interface TransactionDTO {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  memo: string | null;
  categoryId: string;
  category: CategoryDTO;
}

interface FormState {
  id: string | null;
  date: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
  memo: string;
}

function emptyForm(month: string, categories: CategoryDTO[]): FormState {
  const defaultCategory = categories.find((c) => c.type === "EXPENSE");
  return {
    id: null,
    date: `${month}-01`,
    amount: "",
    type: "EXPENSE",
    categoryId: defaultCategory?.id ?? "",
    memo: "",
  };
}

export function TransactionsClient({
  month,
  initialTransactions,
  categories,
}: {
  month: string;
  initialTransactions: TransactionDTO[];
  categories: CategoryDTO[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(() => emptyForm(month, categories));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = useMemo(
    () => categories.filter((c) => c.type === form.type),
    [categories, form.type]
  );

  function openCreateForm() {
    setForm(emptyForm(month, categories));
    setError(null);
    setShowForm(true);
  }

  function openEditForm(t: TransactionDTO) {
    setForm({
      id: t.id,
      date: t.date,
      amount: String(t.amount),
      type: t.type,
      categoryId: t.categoryId,
      memo: t.memo ?? "",
    });
    setError(null);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount <= 0) {
      setError("金額は正の整数で入力してください");
      return;
    }
    if (!form.categoryId) {
      setError("カテゴリを選択してください");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        date: form.date,
        amount,
        type: form.type,
        categoryId: form.categoryId,
        memo: form.memo.trim() || undefined,
      };
      const res = await fetch(form.id ? `/api/transactions/${form.id}` : "/api/transactions", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(typeof body?.error === "string" ? body.error : "保存に失敗しました");
        return;
      }
      setShowForm(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("この取引を削除しますか？")) return;
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      alert("削除に失敗しました");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {!showForm && (
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + 取引を追加
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border bg-white p-4">
          <div className="flex gap-2">
            {(["EXPENSE", "INCOME"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  const firstOfType = categories.find((c) => c.type === t);
                  setForm((f) => ({ ...f, type: t, categoryId: firstOfType?.id ?? "" }));
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  form.type === t
                    ? t === "EXPENSE"
                      ? "bg-rose-600 text-white"
                      : "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {t === "EXPENSE" ? "支出" : "収入"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm">
              日付
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="mt-1 w-full rounded-md border px-3 py-2"
              />
            </label>
            <label className="text-sm">
              金額（円）
              <input
                type="number"
                required
                min={1}
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                className="mt-1 w-full rounded-md border px-3 py-2"
              />
            </label>
            <label className="text-sm">
              カテゴリ
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="mt-1 w-full rounded-md border px-3 py-2"
              >
                <option value="" disabled>
                  選択してください
                </option>
                {categoryOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              メモ（任意）
              <input
                type="text"
                value={form.memo}
                onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
                className="mt-1 w-full rounded-md border px-3 py-2"
              />
            </label>
          </div>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {form.id ? "更新する" : "追加する"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              キャンセル
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full divide-y text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-2 font-medium">日付</th>
              <th className="px-4 py-2 font-medium">種別</th>
              <th className="px-4 py-2 font-medium">カテゴリ</th>
              <th className="px-4 py-2 font-medium">メモ</th>
              <th className="px-4 py-2 text-right font-medium">金額</th>
              <th className="px-4 py-2 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {initialTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  この月の取引はまだありません
                </td>
              </tr>
            ) : (
              initialTransactions.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap px-4 py-2">{t.date}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        t.type === "INCOME" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {t.type === "INCOME" ? "収入" : "支出"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: t.category.color }}
                      />
                      {t.category.name}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-gray-500">{t.memo}</td>
                  <td
                    className={`px-4 py-2 text-right font-medium ${
                      t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {formatYen(t.amount)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-right">
                    <button type="button" onClick={() => openEditForm(t)} className="mr-3 text-blue-600 hover:underline">
                      編集
                    </button>
                    <button type="button" onClick={() => handleDelete(t.id)} className="text-rose-600 hover:underline">
                      削除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
