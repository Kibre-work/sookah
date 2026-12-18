import "server-only";
import { cache } from "react";
import { db } from "@/shared/lib/db";
import { getCurrentUser } from "@/features/auth/session";

// Set of saved product ids for the logged-in user, or null if logged out.
// cache(): one database lookup per page load, shared by all cards.
export const getFavoriteIds = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const rows = await db.favorite.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });
  return new Set(rows.map((r) => r.productId));
});

// Full products for the account page, newest saved first.
export async function getFavoriteProducts() {
  const user = await getCurrentUser();
  if (!user) return [];

  const rows = await db.favorite.findMany({
    where: { userId: user.id, product: { isActive: true } },
    orderBy: { createdAt: "desc" },
    include: { product: { include: { category: true } } },
  });

  return rows.map(({ product: p }) => ({
    id: p.id,
    slug: p.slug,
    name: { en: p.nameEn, ar: p.nameAr },
    description: { en: p.descriptionEn, ar: p.descriptionAr },
    price: p.priceFils / 100,
    category: p.category.slug,
    trending: p.isTrending,
    image: p.imageUrl,
  }));
}