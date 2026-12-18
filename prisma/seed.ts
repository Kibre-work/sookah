import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { categories } from "../src/features/menu/data/categories";
import { products } from "../src/features/menu/data/products";
import { packages } from "../src/features/packages/data/packages";

const adapter = new PrismaPg({ connectionString: process.env.DIRECT_URL });
const prisma = new PrismaClient({ adapter });

// 18 AED -> 1800 fils (whole numbers, no rounding errors)
const toFils = (aed: number) => Math.round(aed * 100);

async function main() {
  // 1. categories (remember each id, products need it)
  const categoryIds: Record<string, string> = {};

  for (const [i, c] of categories.entries()) {
    const data = {
      nameEn: c.name.en,
      nameAr: c.name.ar,
      icon: c.icon,
      href: c.href,
      sortOrder: i,
    };
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: data,
      create: { slug: c.slug, ...data },
    });
    categoryIds[c.slug] = row.id;
  }

  // 2. products
  for (const [i, p] of products.entries()) {
    const data = {
      nameEn: p.name.en,
      nameAr: p.name.ar,
      descriptionEn: p.description?.en ?? "",
      descriptionAr: p.description?.ar ?? "",
      priceFils: toFils(p.price),
      imageUrl: p.image ?? null,
      isTrending: Boolean(p.trending),
      sortOrder: i,
      categoryId: categoryIds[p.category],
    };
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { slug: p.slug, ...data },
    });
  }

  // 3. gift packages with their "what's inside" lines
  for (const [i, g] of packages.entries()) {
    const items = g.items.map((x, n) => ({
      textEn: x.en,
      textAr: x.ar,
      sortOrder: n,
    }));
    const data = {
      nameEn: g.name.en,
      nameAr: g.name.ar,
      descriptionEn: g.description?.en ?? "",
      descriptionAr: g.description?.ar ?? "",
      priceFils: toFils(g.price),
      imageUrl: g.image ?? null,
      sortOrder: i,
    };
    await prisma.package.upsert({
      where: { slug: g.slug },
      update: { ...data, items: { deleteMany: {}, create: items } },
      create: { slug: g.slug, ...data, items: { create: items } },
    });
  }

  console.log("Seed finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());