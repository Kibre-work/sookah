"use client";

import { usePathname } from "next/navigation";
import { GlobeIcon } from "./icons";

export default function LanguageSwitch({ lang, label }) {//label means the text to display for the language switch
  const pathname = usePathname();
  const other = lang === "ar" ? "en" : "ar";
  const rest = pathname.replace(/^\/(en|ar)/, "");
  const href = `/${other}${rest}`;//othermeans the other language, so if the current language is Arabic (ar), then the other language is English (en), and vice versa. The rest variable contains the current pathname without the language prefix. The href variable constructs the new URL by combining the other language with the rest of the pathname.
//rest means the remaining part of the URL after removing the language prefix. For example, if the current pathname is /en/menu/coffee, then rest will be /menu/coffee. If the current pathname is /ar/packages, then rest will be /packages.
  return (
    <a href={href} className="lang-btn" hrefLang={other} lang={other}>
      <GlobeIcon size={20} />
      <span>{label}</span>
    </a>
  );
}
// STEPS TO BUILD LANGUAGE SWITCHING
// 1. config.js (i18n): locales, defaultLocale, isLocale(), dirOf()
// 2. en.js and ar.js (i18n): the words, same keys, different values
// 3. dictionaries.js (i18n): imports en and ar, getDictionary(locale) returns one
// 4. app/[lang]/layout.js and page.js: [lang] folder gives us lang from the URL
// 5. layout.js imports config.js (isLocale, dirOf) and sets <html lang dir>;
//    renders SiteHeader and SiteFooter, passing lang
// 6. Each UI component: const t = getDictionary(lang).section
// 7. src/proxy.js: uses config.js, redirects "/" to /en or /ar by Accept-Language
// 8. LanguageSwitch.jsx ("use client"): usePathname, other = opposite language,
//    rest = path without language, href = `/${other}${rest}`