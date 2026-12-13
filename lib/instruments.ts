import { INSTRUMENT_IDS } from "@/lib/constants";
import { getDefaultLocale, type Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";

/**
 * Vorschläge für Instrument-Felder. Der Wert wird als Freitext gespeichert und
 * in der Bühnenansicht mit Noten-Bezeichnungen verglichen — deshalb folgt er der
 * Instanz-Sprache (`DEFAULT_LOCALE`), nicht der persönlichen UI-Sprache.
 */
export function instrumentSuggestions(locale: Locale = getDefaultLocale()): string[] {
  const t = createT(locale);
  return INSTRUMENT_IDS.map((id) => t(`status.instrument.${id}`));
}
