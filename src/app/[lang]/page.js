import Hero from "@/shared/ui/Hero";
import CategoryTiles from "@/features/menu/components/CategoryTiles";
import ProductSection from "@/features/menu/components/ProductSection";
import { getDictionary } from "@/shared/i18n/dictionaries";
import {
  getCategories,
  getTrendingProducts,
  getProductsByCategory,
} from "@/features/menu/queries";

export default async function Home({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).products;

  const [trending, categories] = await Promise.all([
    getTrendingProducts(),
    getCategories(),
  ]);

  // One list of products per category
  const sections = await Promise.all(
    categories.map(async (category) => ({
      category,
      products: await getProductsByCategory(category.slug),
    }))
  );

  return (
    <main>
      <Hero lang={lang} />
      <CategoryTiles lang={lang} />

      {trending.length > 0 && (
        <ProductSection lang={lang} title={t.trending} products={trending} />
      )}

      {sections
        .filter((s) => s.products.length > 0)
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