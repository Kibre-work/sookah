import en from "./en";
import ar from "./ar";

const dictionaries = { en, ar };

export function getDictionary(locale) {
  return dictionaries[locale] ?? dictionaries.en;
}