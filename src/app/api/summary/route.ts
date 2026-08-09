import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentMonth, isValidMonth, monthRange } from "@/lib/month";

export async function GET(request: NextRequest) {
  const month = request.nextUrl.searchParams.get("month") ?? currentMonth();
  if (!isValidMonth(month)) {
    return NextResponse.json({ error: "month は YYYY-MM 形式で指定してください" }, { status: 400 });
  }

  const { start, end } = monthRange(month);

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: start, lt: end } },
    include: { category: true },
  });

  let income = 0;
  let expense = 0;
  const byCategory = new Map<
    string,
    { categoryId: string; name: string; color: string; type: "INCOME" | "EXPENSE"; total: number }
  >();

  for (const t of transactions) {
    if (t.type === "INCOME") income += t.amount;
    else expense += t.amount;

    const entry = byCategory.get(t.categoryId);
    if (entry) {
      entry.total += t.amount;
    } else {
      byCategory.set(t.categoryId, {
        categoryId: t.categoryId,
        name: t.category.name,
        color: t.category.color,
        type: t.type,
        total: t.amount,
      });
    }
  }

  return NextResponse.json({
    month,
    income,
    expense,
    balance: income - expense,
    byCategory: Array.from(byCategory.values()).sort((a, b) => b.total - a.total),
  });
}
