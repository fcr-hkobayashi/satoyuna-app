import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidMonth, monthRange } from "@/lib/month";

const createTransactionSchema = z.object({
  date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "日付が不正です"),
  amount: z.number().int().positive().max(100_000_000),
  type: z.enum(["INCOME", "EXPENSE"]),
  memo: z.string().trim().max(200).optional(),
  categoryId: z.string().min(1),
});

export async function GET(request: NextRequest) {
  const month = request.nextUrl.searchParams.get("month");
  if (month && !isValidMonth(month)) {
    return NextResponse.json({ error: "month は YYYY-MM 形式で指定してください" }, { status: 400 });
  }

  const where = month ? { date: { gte: monthRange(month).start, lt: monthRange(month).end } } : {};

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(transactions);
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createTransactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: parsed.data.categoryId } });
  if (!category) {
    return NextResponse.json({ error: "カテゴリが見つかりません" }, { status: 404 });
  }
  if (category.type !== parsed.data.type) {
    return NextResponse.json({ error: "カテゴリの種別と取引種別が一致しません" }, { status: 400 });
  }

  const transaction = await prisma.transaction.create({
    data: {
      date: new Date(parsed.data.date),
      amount: parsed.data.amount,
      type: parsed.data.type,
      memo: parsed.data.memo || null,
      categoryId: parsed.data.categoryId,
    },
    include: { category: true },
  });

  return NextResponse.json(transaction, { status: 201 });
}
