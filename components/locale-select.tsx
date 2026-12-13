"use client";

import { LOCALES, type Locale } from "@/lib/i18n/config";
import { useT } from "@/lib/i18n/client";

/** Sprachwahl für Profil/Konto. Wert "" = Instanz-Standard. */
export function LocaleSelect({
  id,
  value,
  defaultLocale,
}: {
  id: string;
  /** Gespeicherte Nutzersprache (null = Standard). */
  value: Locale | null;
  /** Instanz-Standard, vom Server übergeben (process.env ist im Client nicht verfügbar). */
  defaultLocale: Locale;
}) {
  const t = useT();
  return (
    <div>
      <label className="label" htmlFor={id}>
        {t("profile.language.label")}
      </label>
      <select className="input" id={id} name="locale" defaultValue={value ?? ""}>
        <option value="">
          {t("profile.language.default", {
            language: t(`profile.language.defaultName.${defaultLocale}`),
          })}
        </option>
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {t(`profile.language.own.${l}`)}
          </option>
        ))}
      </select>
      <p className="mt-1 text-xs text-faint">{t("profile.language.hint")}</p>
    </div>
  );
}
