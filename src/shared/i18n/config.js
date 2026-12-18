export const locales = ["en", "ar"];
export const defaultLocale = "en";

export function isLocale(value) {
  return locales.includes(value);
}

export function dirOf() {
  // The layout stays left-to-right in every language; only the words change.
  // To mirror the whole page for Arabic later, return "rtl" when locale === "ar".
  return "ltr";
}