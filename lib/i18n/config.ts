// Sprachen und Sprachauflösung — rein, server- und clienttauglich.

export const LOCALES = ["de", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** "en-US" → "en", "DE_at" → "de"; alles Unbekannte → null. */
export function normalizeLocale(v: string | null | undefined): Locale | null {
  if (!v) return null;
  const lang = v.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(lang) ? lang : null;
}

let warned = false;

/** Instanz-Standard aus `DEFAULT_LOCALE` (Fallback „de"). Wird zur Aufrufzeit gelesen. */
export function getDefaultLocale(): Locale {
  const raw = process.env.DEFAULT_LOCALE;
  const locale = normalizeLocale(raw);
  if (!locale && raw && raw.trim() && !warned) {
    warned = true;
    console.warn(
      `DEFAULT_LOCALE="${raw}" wird nicht unterstützt (erlaubt: ${LOCALES.join(", ")}) — nutze "de".`,
    );
  }
  return locale ?? "de";
}

/** Gespeicherte Nutzersprache (kann null/unbekannt sein) → konkrete Sprache. */
export function resolveLocale(userLocale: string | null | undefined): Locale {
  return normalizeLocale(userLocale) ?? getDefaultLocale();
}

/** Wählt aus einem Accept-Language-Header die unterstützte Sprache mit dem höchsten q-Wert. */
export function pickLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return getDefaultLocale();
  let best: { locale: Locale; q: number } | null = null;
  for (const part of acceptLanguage.split(",")) {
    const [tag, ...attrs] = part.split(";");
    const locale = normalizeLocale(tag);
    if (!locale) continue;
    let q = 1;
    for (const a of attrs) {
      const m = /^\s*q\s*=\s*(-?[\d.]+)\s*$/i.exec(a);
      if (m) q = Number(m[1]);
    }
    if (!Number.isFinite(q) || q < 0 || q > 1) continue; // ungültig → Eintrag ignorieren
    if (q === 0) continue; // q=0 heißt „nicht akzeptabel“
    if (!best || q > best.q) best = { locale, q };
  }
  return best?.locale ?? getDefaultLocale();
}

/** Für neue Konten nur Abweichungen vom Instanz-Standard speichern (sonst null = folgt dem Standard). */
export function localeForNewAccount(detected: Locale): Locale | null {
  return detected === getDefaultLocale() ? null : detected;
}

/** Formularfeld `locale`: "" oder Unbekanntes → null (Standard), sonst die Sprache. */
export function readLocaleForm(formData: FormData): Locale | null {
  const v = formData.get("locale");
  return isLocale(v) ? v : null;
}
