import { notFound } from "next/navigation";
import { locales } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/dictionaries";
import {
  getCategories,
  getCategoryBySlug,
  getProductsByCategory,
} from "@/features/menu/queries";
import ProductCard from "@/features/menu/components/ProductCard";

export async function generateStaticParams() {
  const categories = await getCategories();

  return locales.flatMap((lang) =>
    categories.map((c) => ({ lang, category: c.slug }))
  );
}

export default async function CategoryPage({ params }) {
  const { lang, category: slug } = await params;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const t = getDictionary(lang).menu;
  const products = await getProductsByCategory(slug);

  return (
    <main className="page">
      <h1 className="page-title" dir="auto">
        {category.name[lang] ?? category.name.en}
      </h1>

      {products.length === 0 ? (
        <p className="page-empty" dir="auto">{t.empty}</p>
      ) : (
        <ul className="card-grid">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} lang={lang} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}