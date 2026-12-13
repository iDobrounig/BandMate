"use client";

import { createContext, useContext, useMemo } from "react";
import type { Locale } from "./config";
import { translate, type Dictionary, type Params, type T, type TranslationKey } from "./translate";

type Value = { locale: Locale; dict: Dictionary };
const I18nContext = createContext<Value | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function useI18n(): Value {
  const v = useContext(I18nContext);
  if (!v) throw new Error("useT/useLocale außerhalb von <I18nProvider>");
  return v;
}

export function useT(): T {
  const { locale, dict } = useI18n();
  return useMemo(() => {
    const t = (key: TranslationKey, params?: Params) => translate(dict, locale, key, params);
    return Object.assign(t, { locale });
  }, [dict, locale]);
}

export function useLocale(): Locale {
  return useI18n().locale;
}
