export function formatPrice(price, lang) {
  // "-u-nu-latn" keeps normal digits (1, 2, 3) on the Arabic page too.
  const locale = lang === "ar" ? "ar-AE-u-nu-latn" : "en-AE";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}