import type { Locale } from "./config";

/** Datum/Uhrzeit: de → de-AT (wie bisher), en → en-GB. */
export const DATE_LOCALE: Record<Locale, string> = { de: "de-AT", en: "en-GB" };

/**
 * Beträge: de → de-DE (Punkt als Tausendertrenner; de-AT rendert ein schmales
 * Leerzeichen), en → en-GB.
 */
export const NUMBER_LOCALE: Record<Locale, string> = { de: "de-DE", en: "en-GB" };
