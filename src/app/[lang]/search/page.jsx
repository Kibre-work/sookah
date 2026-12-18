import { Suspense } from "react";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCategories, getProductsByCategory } from "@/features/menu/queries";
import { getPackages } from "@/features/packages/queries";
import ProductSection from "@/features/menu/components/ProductSection";
import PackageCard from "@/features/packages/components/PackageCard";

// products: true if the name or description contains what the customer typed
function matches(item, q) {
  const text = [
    item.name.en,
    item.name.ar,
    item.description.en,
    item.description.ar,
  ]
    .join(" ")
    .toLowerCase();
  return text.includes(q);
}

// packages: match only the name, in both languages
function matchesName(item, q) {
  return `${item.name.en} ${item.name.ar}`.toLowerCase().includes(q);
}

// This part reads the address (?q=...), so it lives inside <Suspense>
async function Results({ params, searchParams }) {
  const { lang } = await params;
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();
  const t = getDictionary(lang).search;

  let products = [];
  let packages = [];

  if (query) {
    const categories = await getCategories();
    const all = (
      await Promise.all(categories.map((c) => getProductsByCategory(c.slug)))
    ).flat();

    products = all.filter((p) => matches(p, query));

    // words that mean "show me the gift packages"
    const packageKeywords =
      `${t.packages} package packages gift gifts باقة باقات هدية هدايا`.toLowerCase();
    const wantsAllPackages = query.length >= 3 && packageKeywords.includes(query);

    const allPackages = await getPackages();
    packages = wantsAllPackages
      ? allPackages
      : allPackages.filter((p) => matchesName(p, query));
  }

  return (
    <>
      <h1 className="page-title">{t.title}</h1>

      {products.length === 0 && packages.length === 0 && (
        <p className="page-empty">{t.none}</p>
      )}

      {products.length > 0 && (
        <ProductSection lang={lang} title={t.menu} products={products} />
      )}

      {packages.length > 0 && (
        <section className="row-section">
          <h2 className="row-title">{t.packages}</h2>
          <ul className="card-grid">
            {packages.map((p) => (
              <li key={p.id}>
                <PackageCard item={p} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function SearchPage({ params, searchParams }) {
  return (
    <main className="page">
      <Suspense fallback={null}>
        <Results params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}