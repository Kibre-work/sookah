import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { formatPrice } from "@/shared/lib/format";
import { getPackageBySlug } from "@/features/packages/queries";
import RequestButtons from "@/features/requests/components/RequestButtons";
import { GiftIcon } from "@/shared/ui/icons";

// Reads the URL (lang + slug), so it lives inside <Suspense>.
async function PackageContent({ params }) {
  const { lang, slug } = await params;
  const t = getDictionary(lang).packages;

  const pkg = await getPackageBySlug(slug);
  if (!pkg) notFound();

  const name = pkg.name[lang] ?? pkg.name.en;
  const description = pkg.description?.[lang] ?? pkg.description?.en ?? "";

  return (
    <article className="pd">
      <Link href={`/${lang}/packages`} className="back-link">
        {t.back}
      </Link>

      <div className="pd-grid">
        <div className="pd-media">
          {pkg.image ? (
            <Image
              src={pkg.image}
              alt={name}
              fill
              sizes="(max-width: 860px) 100vw, 520px"
              className="card-img"
            />
          ) : (
            <GiftIcon size={72} />
          )}
        </div>

        <div className="pd-panel">
          <span className="pd-eyebrow">{t.eyebrow}</span>
          <h1 className="pd-title" dir="auto">{name}</h1>
          {description && <p className="pd-desc" dir="auto">{description}</p>}

          <hr className="pd-divider" />

          <h2 className="pd-section">{t.inside}</h2>
          <ul className="pd-items">
            {pkg.items.map((item, i) => (
              <li key={i} dir="auto">{item[lang] ?? item.en}</li>
            ))}
          </ul>

          <hr className="pd-divider" />

          <div className="pd-price-row">
            <span className="pd-price-label">{t.priceLabel}</span>
            <span className="pd-price">{formatPrice(pkg.price, lang)}</span>
          </div>

          <div className="pd-actions">
            <Suspense fallback={null}>
              <RequestButtons packageId={pkg.id} lang={lang} t={t} />
            </Suspense>
          </div>

          <p className="pd-note" dir="auto">{t.note}</p>
        </div>
      </div>
    </article>
  );
}

export default function PackageDetailPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={null}>
        <PackageContent params={params} />
      </Suspense>
    </main>
  );
}