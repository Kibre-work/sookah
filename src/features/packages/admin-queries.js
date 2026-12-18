import "server-only";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";

// All gift packages for the owner (also the hidden ones).
export async function getAdminPackages() {
  await requireAdmin();

  const rows = await db.package.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { items: true, requests: true } } },
  });

  return rows.map((p) => ({
    id: p.id,
    name: p.nameEn,
    priceAed: p.priceFils / 100,
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    itemCount: p._count.items,
    requestCount: p._count.requests,
  }));
}

// One package for the edit form. Items come back as text, one per line.
export async function getAdminPackage(id) {
  await requireAdmin();

  const p = await db.package.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!p) return null;

  return {
    id: p.id,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    price: p.priceFils / 100,
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    itemsEn: p.items.map((i) => i.textEn).join("\n"),
    itemsAr: p.items.map((i) => i.textAr).join("\n"),
  };
}