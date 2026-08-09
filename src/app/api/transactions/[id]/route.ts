import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const updateTransactionSchema = z.object({
  date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "日付が不正です"),
  amount: z.number().int().positive().max(100_000_000),
  type: z.enum(["INCOME", "EXPENSE"]),
  memo: z.string().trim().max(200).optional(),
  categoryId: z.string().min(1),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateTransactionSchema.safeParse(body);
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

  try {
    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        date: new Date(parsed.data.date),
        amount: parsed.data.amount,
        type: parsed.data.type,
        memo: parsed.data.memo || null,
        categoryId: parsed.data.categoryId,
      },
      include: { category: true },
    });
    return NextResponse.json(transaction);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "取引が見つかりません" }, { status: 404 });
    }
    throw error;
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.transaction.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "取引が見つかりません" }, { status: 404 });
    }
    throw error;
  }
  return new NextResponse(null, { status: 204 });
}
