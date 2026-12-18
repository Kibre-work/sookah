import { getCategories, getProductsByCategory } from "@/features/menu/queries";
import ProductSection from "@/features/menu/components/ProductSection";

export default async function MenuPage({ params }) {
  const { lang } = await params;

  const categories = await getCategories();

  // get the products of every category
  const sections = await Promise.all(
    categories.map(async (c) => ({
      category: c,
      products: await getProductsByCategory(c.slug),
    }))
  );

  return (
    <main className="page">
      {sections
        .filter((s) => s.products.length > 0) // skip empty ones, e.g. Gifts
        .map((s) => (
          <ProductSection
            key={s.category.slug}
            lang={lang}
            title={s.category.name[lang] ?? s.category.name.en}
            products={s.products}
          />
        ))}
    </main>
  );
}