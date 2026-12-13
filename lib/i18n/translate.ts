// Übersetzen — rein, server- und clienttauglich. Typen leiten sich aus dem deutschen Wörterbuch ab.
import type { de } from "./de";
import type { Locale } from "./config";

// Achtung: Ein Bereich, dessen einzige Schlüssel `one` und `other` sind, gilt als Plural-Blatt —
// Bereiche nie so benennen.
export type PluralForms = { one: string; other: string };
export type Leaf = string | PluralForms;

type Widen<T> = T extends string
  ? string
  : T extends PluralForms
    ? PluralForms
    : { -readonly [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof de>;

type Paths<D, P extends string = ""> = {
  [K in keyof D & string]: D[K] extends Leaf ? `${P}${K}` : Paths<D[K], `${P}${K}.`>;
}[keyof D & string];

/** Alle Punkt-Pfade, die auf ein Blatt (String oder Plural-Objekt) zeigen. */
export type TranslationKey = Paths<Dictionary>;

export type Params = Record<string, string | number>;

export type T = ((key: TranslationKey, params?: Params) => string) & { locale: Locale };

const pluralRules = new Map<Locale, Intl.PluralRules>();
function pluralCategory(locale: Locale, count: number): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale);
  if (!rules) pluralRules.set(locale, (rules = new Intl.PluralRules(locale)));
  return rules.select(count);
}

export function translate(
  dict: Dictionary,
  locale: Locale,
  key: TranslationKey,
  params?: Params,
): string {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    node = (node as Record<string, unknown> | undefined)?.[part];
  }
  let text: string;
  if (typeof node === "string") {
    text = node;
  } else if (node && typeof node === "object") {
    const forms = node as Partial<PluralForms> & Record<string, string>;
    const count = Number(params?.count);
    const category = Number.isFinite(count) ? pluralCategory(locale, count) : "other";
    text = forms[category] ?? forms.other ?? key;
  } else {
    return key; // Schlüssel fehlt — sichtbar statt Absturz
  }
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : m,
  );
}
