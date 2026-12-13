import type { Locale } from "./config";
import { de } from "./de";
import { en } from "./en";
import { translate, type Dictionary, type Params, type T, type TranslationKey } from "./translate";

const DICTIONARIES: Record<Locale, Dictionary> = { de, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export function createT(locale: Locale): T {
  const dict = getDictionary(locale);
  const t = (key: TranslationKey, params?: Params) => translate(dict, locale, key, params);
  return Object.assign(t, { locale });
}
