import "server-only";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";

// All products for the owner (also the hidden ones).
export async function getAdminProducts() {
  await requireAdmin();

  const rows = await db.product.findMany({
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: { category: { select: { nameEn: true } } },
  });

  return rows.map((p) => ({
    id: p.id,
    name: p.nameEn,
    category: p.category.nameEn,
    priceAed: p.priceFils / 100,
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    isTrending: p.isTrending,
  }));
}

// Categories for the dropdown in the form.
export async function getAdminCategories() {
  await requireAdmin();

  return db.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, nameEn: true },
  });
}
// One product for the edit form.
export async function getAdminProduct(id) {
  await requireAdmin();

  const p = await db.product.findUnique({ where: { id } });
  if (!p) return null;

  return {
    id: p.id,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    categoryId: p.categoryId,
    price: p.priceFils / 100,
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    isTrending: p.isTrending,
  };
}