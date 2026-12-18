import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SearchIcon, MenuIcon, GiftIcon, HeartIcon } from "./icons";
import LanguageSwitch from "./LanguageSwitch";
import AuthNav from "./AuthNav";
import { getDictionary } from "@/shared/i18n/dictionaries";

export default function SiteHeader({ lang }) {
  const t = getDictionary(lang).header;

  return (
    <header className="site-header">
      <Link href={`/${lang}`} className="site-logo">
        <Image
          src="/sookah-logo1.png"
          alt="Sookah, before you go"
          width={300}
          height={130}
          preload
        />
      </Link>

      <form action={`/${lang}/search`} className="site-search">
        <SearchIcon size={20} />
        <input
          type="search"
          name="q"
          placeholder={t.searchPlaceholder}
          aria-label={t.searchLabel}
        />
      </form>

      <nav className="site-nav">
        <Link href={`/${lang}/menu`} aria-label={t.menu} className="icon-link">
          <MenuIcon />
        </Link>
        <Link
          href={`/${lang}/packages`}
          aria-label={t.packages}
          className="icon-link"
        >
          <GiftIcon />
        </Link>
        <Link
          href={`/${lang}/account`}
          aria-label={t.saved}
          className="icon-link"
        >
          <HeartIcon />
        </Link>
        <Suspense
  fallback={
    <span className="lang-btn" aria-hidden="true">{t.switchTo}</span>
  }
>
  <LanguageSwitch lang={lang} label={t.switchTo} />
</Suspense>

        {/* reads the login cookie, so it waits inside Suspense */}
        <Suspense
          fallback={
            <Link href={`/${lang}/signup`} className="btn-primary">
              {t.signUp}
            </Link>
          }
        >
          <AuthNav lang={lang} t={t} />
        </Suspense>
      </nav>
    </header>
  );
}