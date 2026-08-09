import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const transactionCount = await prisma.transaction.count({ where: { categoryId: id } });
  if (transactionCount > 0) {
    return NextResponse.json(
      { error: "このカテゴリを使用している取引があるため削除できません" },
      { status: 409 }
    );
  }

  try {
    await prisma.category.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "カテゴリが見つかりません" }, { status: 404 });
    }
    throw error;
  }

  return new NextResponse(null, { status: 204 });
}
