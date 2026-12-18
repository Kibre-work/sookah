import { cacheTag } from "next/cache";
import { db } from "@/shared/lib/db";

// The database stores nameEn / nameAr. The pages expect name: { en, ar }.
// These small helpers convert one shape into the other.
function toCategory(c) {
  return {
    id: c.id,
    slug: c.slug,
    icon: c.icon,
    href: c.href,
    name: { en: c.nameEn, ar: c.nameAr },
  };
}

function toProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    category: p.category.slug,
    price: p.priceFils / 100, // fils -> AED
    image: p.imageUrl,
    trending: p.isTrending,
    name: { en: p.nameEn, ar: p.nameAr },
    description: { en: p.descriptionEn, ar: p.descriptionAr },
  };
}

const withCategory = { category: { select: { slug: true } } };

export async function getCategories() {
  "use cache";
  cacheTag("categories");

  const rows = await db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map(toCategory);
}

export async function getCategoryBySlug(slug) {
  "use cache";
  cacheTag("categories");

  const row = await db.category.findFirst({
    where: { slug, isActive: true },
  });
  return row ? toCategory(row) : null;
}

export async function getTrendingProducts() {
  "use cache";
  cacheTag("products");

  const rows = await db.product.findMany({
    where: { isTrending: true, isActive: true },
    orderBy: { sortOrder: "asc" },
    include: withCategory,
  });
  return rows.map(toProduct);
}

export async function getProductsByCategory(slug) {
  "use cache";
  cacheTag("products");

  const rows = await db.product.findMany({
    where: { isActive: true, category: { slug } },
    orderBy: { sortOrder: "asc" },
    include: withCategory,
  });
  return rows.map(toProduct);
}