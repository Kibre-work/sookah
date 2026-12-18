import Image from "next/image";
import { site } from "@/shared/config/site";
import { CupIcon, HeartIcon } from "@/shared/ui/icons";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { formatPrice } from "@/shared/lib/format";
import { Suspense } from "react";
import FavoriteHeart from "@/features/favorites/components/FavoriteHeart";
function PlusIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function ProductCard({ product, lang }) {
  const t = getDictionary(lang).products;
  const name = product.name[lang] ?? product.name.en;
  const description =
    product.description?.[lang] ?? product.description?.en ?? "";

  return (
    <article className="card">
      <div className="card-media">
        {product.image ? (
          <Image
            src={product.image}
            alt={name}
            fill
            sizes="280px"
            className="card-img"
          />
        ) : (
          <CupIcon size={44} />
        )}
      </div>

      <Suspense fallback={<span className="card-heart" aria-hidden="true"><HeartIcon size={20} /></span>}>
  <FavoriteHeart productId={product.id} lang={lang} label={t.save} />
</Suspense>

      <div className="card-body">
        <h3 className="card-name" dir="auto">{name}</h3>
        {description && (
          <p className="card-desc" dir="auto">{description}</p>
        )}
        <div className="card-foot">
          <p className="card-price">{formatPrice(product.price, lang)}</p>
          <a
            href={site.talabatUrl}
            className="card-add"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.order}
          >
            <PlusIcon />
          </a>
        </div>
      </div>
    </article>
  );
}