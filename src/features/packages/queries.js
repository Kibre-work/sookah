import { cacheTag } from "next/cache";
import { db } from "@/shared/lib/db";

function toPackage(g) {
  return {
    id: g.id,
    slug: g.slug,
    price: g.priceFils / 100,
    image: g.imageUrl,
    name: { en: g.nameEn, ar: g.nameAr },
    description: { en: g.descriptionEn, ar: g.descriptionAr },
    items: g.items.map((x) => ({ en: x.textEn, ar: x.textAr })),
  };
}

const withItems = { items: { orderBy: { sortOrder: "asc" } } };

export async function getPackages() {
  "use cache";
  cacheTag("packages");

  const rows = await db.package.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: withItems,
  });
  return rows.map(toPackage);
}

export async function getPackageBySlug(slug) {
  "use cache";
  cacheTag("packages");

  const row = await db.package.findFirst({
    where: { slug, isActive: true },
    include: withItems,
  });
  return row ? toPackage(row) : null;
}