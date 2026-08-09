import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentMonth, isValidMonth, monthRange } from "@/lib/month";
import { formatYen } from "@/lib/format";
import { MonthPicker } from "@/components/MonthPicker";
import { CategoryPieChart } from "@/components/CategoryPieChart";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const sp = await searchParams;
  const month = sp.month && isValidMonth(sp.month) ? sp.month : currentMonth();
  const { start, end } = monthRange(month);

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: start, lt: end } },
    include: { category: true },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  let income = 0;
  let expense = 0;
  const expenseByCategory = new Map<string, { name: string; color: string; total: number }>();

  for (const t of transactions) {
    if (t.type === "INCOME") {
      income += t.amount;
    } else {
      expense += t.amount;
      const entry = expenseByCategory.get(t.categoryId);
      if (entry) {
        entry.total += t.amount;
      } else {
        expenseByCategory.set(t.categoryId, {
          name: t.category.name,
          color: t.category.color,
          total: t.amount,
        });
      }
    }
  }

  const balance = income - expense;
  const chartData = Array.from(expenseByCategory.values()).sort((a, b) => b.total - a.total);
  const recent = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <MonthPicker month={month} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="収入" value={income} tone="income" />
        <SummaryCard label="支出" value={expense} tone="expense" />
        <SummaryCard label="収支" value={balance} tone={balance >= 0 ? "income" : "expense"} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold">カテゴリ別支出</h2>
          {chartData.length > 0 ? (
            <CategoryPieChart data={chartData} />
          ) : (
            <p className="text-sm text-gray-500">この月の支出データがありません</p>
          )}
        </div>

        <div className="rounded-xl border bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">最近の取引</h2>
            <Link href={`/transactions?month=${month}`} className="text-sm text-blue-600 hover:underline">
              すべて見る
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-500">取引がまだありません</p>
          ) : (
            <ul className="divide-y">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: t.category.color }}
                    />
                    <span>{t.category.name}</span>
                    {t.memo && <span className="text-gray-400">({t.memo})</span>}
                  </div>
                  <span className={t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}>
                    {t.type === "INCOME" ? "+" : "-"}
                    {formatYen(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "income" | "expense";
}) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${tone === "income" ? "text-emerald-600" : "text-rose-600"}`}>
        {formatYen(value)}
      </p>
    </div>
  );
}
