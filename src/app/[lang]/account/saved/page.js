import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCurrentUser } from "@/features/auth/session";
import { getFavoriteProducts } from "@/features/favorites/queries";
import ProductSection from "@/features/menu/components/ProductSection";

async function SavedContent({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).account;

  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login`);

  const saved = await getFavoriteProducts();

  return (
    <main className="page">
      {saved.length === 0 ? (
        <>
          <h1 className="page-title">{t.savedTitle}</h1>
          <p className="page-empty" dir="auto">{t.savedEmpty}</p>
        </>
      ) : (
        <ProductSection title={t.savedTitle} products={saved} lang={lang} />
      )}
    </main>
  );
}

export default function SavedPage({ params }) {
  return (
    <Suspense fallback={null}>
      <SavedContent params={params} />
    </Suspense>
  );
}