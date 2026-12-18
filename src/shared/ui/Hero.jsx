import Image from "next/image";
import Link from "next/link";
import { site } from "@/shared/config/site";
import { getDictionary } from "@/shared/i18n/dictionaries";

export default function Hero({ lang }) {
  const t = getDictionary(lang).hero;

  return (
    <section className="hero">
      <Image
        src="/hero-v7.png"
        alt={t.imageAlt}
        fill
        preload
        quality={90}
        sizes="100vw"
        className="hero-img"
      />
      <div className="hero-shade" />

      <div className="hero-frame">
        <div className="hero-text">
          <p className="hero-eyebrow" dir="auto">{t.eyebrow}</p>
          <h1 dir="auto">
            {t.title1}
            <span>{t.title2}</span>
          </h1>
          <p className="hero-sub" dir="auto">{t.sub}</p>

          <div className="hero-actions">
            <a
              href={site.talabatUrl}
              className="btn-hero"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.orderDrinks}
            </a>
            <Link
              href={`/${lang}/menu/roasted-beans`}
              className="btn-hero btn-hero-outline"
            >
              {t.orderBeans}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}