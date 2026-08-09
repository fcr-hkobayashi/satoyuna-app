import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const incomeCategories = [
  { name: "給与", color: "#2563eb" },
  { name: "副業", color: "#0891b2" },
  { name: "その他収入", color: "#65a30d" },
];

const expenseCategories = [
  { name: "食費", color: "#dc2626" },
  { name: "住居費", color: "#ea580c" },
  { name: "水道光熱費", color: "#d97706" },
  { name: "通信費", color: "#ca8a04" },
  { name: "交通費", color: "#65a30d" },
  { name: "日用品", color: "#16a34a" },
  { name: "娯楽・趣味", color: "#0d9488" },
  { name: "医療費", color: "#0284c7" },
  { name: "その他支出", color: "#6b7280" },
];

async function main() {
  for (const c of incomeCategories) {
    await prisma.category.upsert({
      where: { name_type: { name: c.name, type: "INCOME" } },
      update: {},
      create: { ...c, type: "INCOME" },
    });
  }
  for (const c of expenseCategories) {
    await prisma.category.upsert({
      where: { name_type: { name: c.name, type: "EXPENSE" } },
      update: {},
      create: { ...c, type: "EXPENSE" },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
