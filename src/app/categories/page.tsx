import { prisma } from "@/lib/prisma";
import { CategoriesClient } from "./CategoriesClient";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { transactions: true } } },
    orderBy: [{ type: "asc" }, { createdAt: "asc" }],
  });

  const categoryDtos = categories.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    type: c.type,
    transactionCount: c._count.transactions,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">カテゴリ管理</h1>
      <CategoriesClient initialCategories={categoryDtos} />
    </div>
  );
}
