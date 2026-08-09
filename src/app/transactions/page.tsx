import { prisma } from "@/lib/prisma";
import { currentMonth, isValidMonth, monthRange } from "@/lib/month";
import { MonthPicker } from "@/components/MonthPicker";
import { TransactionsClient } from "./TransactionsClient";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const sp = await searchParams;
  const month = sp.month && isValidMonth(sp.month) ? sp.month : currentMonth();
  const { start, end } = monthRange(month);

  const [transactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      where: { date: { gte: start, lt: end } },
      include: { category: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { createdAt: "asc" }] }),
  ]);

  const transactionDtos = transactions.map((t) => ({
    id: t.id,
    date: t.date.toISOString().slice(0, 10),
    amount: t.amount,
    type: t.type,
    memo: t.memo,
    categoryId: t.categoryId,
    category: {
      id: t.category.id,
      name: t.category.name,
      color: t.category.color,
      type: t.category.type,
    },
  }));

  const categoryDtos = categories.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    type: c.type,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">取引</h1>
        <MonthPicker month={month} />
      </div>
      <TransactionsClient month={month} initialTransactions={transactionDtos} categories={categoryDtos} />
    </div>
  );
}
