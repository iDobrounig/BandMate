import { createT } from "./dictionaries";
import type { Params, T, TranslationKey } from "./translate";

/**
 * Fehler mit Übersetzungsschlüssel. `message` ist deutsch (für Logs/Tests);
 * wer ihn dem Nutzer zeigt, rendert ihn mit `errorText(err, t, fallbackKey)`.
 */
export class LocalizedError extends Error {
  constructor(
    public readonly key: TranslationKey,
    public readonly params?: Params
  ) {
    super(createT("de")(key, params));
    this.name = "LocalizedError";
  }
}

export function errorText(err: unknown, t: T, fallbackKey: TranslationKey): string {
  if (err instanceof LocalizedError) return t(err.key, err.params);
  return err instanceof Error ? err.message : t(fallbackKey);
}
