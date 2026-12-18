import { NextResponse } from "next/server";
import { locales, defaultLocale } from "@/shared/i18n/config";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );//checks if the requested URL already contains a valid locale prefix. It iterates through the locales array and checks if the pathname matches any of the locales or starts with a locale followed by a slash. If a match is found, it sets hasLocale to true; otherwise, it remains false.
  if (hasLocale) return NextResponse.next();//if the requested URL already has a valid locale prefix, it allows the request to proceed without any changes. It returns NextResponse.next(), which indicates that the request should continue to the next middleware or route handler without any modifications.

  // CHANGED: the two old lines below used the browser language. They are kept here as comments.
  // const accept = (request.headers.get("accept-language") || "").toLowerCase();//detect the user's preferred language from the Accept-Language header in the request. It retrieves the value of the Accept-Language header, converts it to lowercase, and assigns it to the accept variable.
  // const locale = accept.startsWith("ar") ? "ar" : defaultLocale;//selects the appropriate locale based on the user's preferred language. If the Accept-Language header starts with "ar" (indicating Arabic), it sets the locale to "ar". Otherwise, it defaults to the defaultLocale (which is "en" in this case).

  // NEW: English is always the default. Arabic only opens when the user presses the language button (it links to /ar).
  const locale = defaultLocale;

  request.nextUrl.pathname = `/${locale}${pathname}`;//add the selected locale as a prefix to the pathname of the request URL. This modifies the request URL to include the appropriate language prefix (e.g., "/ar" or "/en") before the original pathname.
  return NextResponse.redirect(request.nextUrl);//redirects the user to the modified URL with the language prefix. It creates a new NextResponse object that performs a redirect to the updated request URL, effectively sending the user to the appropriate localized version of the page.
}

export const config = {
  matcher: ["/((?!api|_next|admin|.*\\..*).*)"],
};//must not match /api, /_next, /admin, or any path that contains a dot (.) to avoid interfering with API routes, Next.js internal routes, admin routes, and static file requests. The matcher pattern ensures that the proxy middleware only applies to relevant page requests that require language detection and redirection.

// The matcher pattern uses a negative lookahead assertion (?!...) to exclude the specified paths and file types from being matched. It allows the proxy middleware to handle only the desired page requests while leaving other routes unaffected.
//If the URL already has a language:
   // Continue.
//Otherwise:
  //  Detect browser language.
  //  Select language.
  //  Add language to URL.
  //  Redirect.
 //dictionary import en.ja and ar.js that contain the translations for each language. The dictionary files are used to provide the appropriate text based on the selected language.
// and proxy imports config.js to get the list of supported locales and the default locale. It uses this information to determine if the requested URL already has a valid locale prefix and to select the appropriate locale based on the user's preferred language.
//user request ....proxy.js checks if the requested URL already has a valid locale prefix. If it does, the request is allowed to proceed without any changes. If not, it detects the user's preferred language from the Accept-Language header, selects the appropriate locale, adds it as a prefix to the pathname, and redirects the user to the modified URL with the language prefix.
//then after proxy.js check rules using config.js the request is passed to the layout.js file which imports config.js to validate the language parameter from the URL. If the language is valid, it sets the lang and dir attributes on the <html> element and renders the SiteHeader and SiteFooter components, passing the lang prop to them. The SiteHeader and SiteFooter components use the getDictionary function to retrieve the appropriate translations based on the selected language.
//where they use the dictionary to display the correct text for the selected language. The LanguageSwitch component allows users to switch between languages by constructing a new URL with the opposite language prefix and redirecting them accordingly.
//which part is  using dictionary? The Hero.jsx component uses the getDictionary function to retrieve the appropriate translations for the hero section based on the selected language. It accesses the hero section of the dictionary using getDictionary(lang).hero and assigns it to the variable t. The component then uses the values from t to display the correct text for the hero section, such as the eyebrow, title, subtitle, and button labels.
//URL...proxy(use config)...lay out(use config)...Hero.jsx(use dictionary,it can get rule from config.js by layout.js)...LanguageSwitch.jsx