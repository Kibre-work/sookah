import "server-only";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";

// All tiles for the owner (also the hidden ones).
export async function getAdminCategoryList() {
  await requireAdmin();

  const rows = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return rows.map((c) => ({
    id: c.id,
    nameEn: c.nameEn,
    nameAr: c.nameAr,
    icon: c.icon,
    href: c.href,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productCount: c._count.products,
  }));
}

export async function getAdminCategory(id) {
  await requireAdmin();

  const c = await db.category.findUnique({ where: { id } });
  if (!c) return null;

  return {
    id: c.id,
    nameEn: c.nameEn,
    nameAr: c.nameAr,
    icon: c.icon,
    href: c.href,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
  };
}