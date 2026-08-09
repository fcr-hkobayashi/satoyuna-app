import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(50),
  type: z.enum(["INCOME", "EXPENSE"]),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const parsedType = type === "INCOME" || type === "EXPENSE" ? type : undefined;

  const categories = await prisma.category.findMany({
    where: parsedType ? { type: parsedType } : undefined,
    orderBy: [{ type: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.category.findUnique({
    where: { name_type: { name: parsed.data.name, type: parsed.data.type } },
  });
  if (existing) {
    return NextResponse.json({ error: "同じ名前・種別のカテゴリが既に存在します" }, { status: 409 });
  }

  const category = await prisma.category.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      color: parsed.data.color ?? "#6b7280",
    },
  });

  return NextResponse.json(category, { status: 201 });
}
