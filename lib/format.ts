import type { Locale } from "@/lib/i18n/config";
import { DATE_LOCALE, NUMBER_LOCALE } from "@/lib/i18n/format";

/** Sekunden → "3:45" */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "–";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** "3:45" oder "225" → Sekunden */
export function parseDuration(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d+):([0-5]?\d)$/);
  if (match) return Number(match[1]) * 60 + Number(match[2]);
  const n = Number(trimmed);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export function formatDate(
  date: Date | string | null | undefined,
  locale: Locale = "de",
): string {
  if (!date) return "–";
  const d = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;
  return d.toLocaleDateString(DATE_LOCALE[locale], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | null | undefined, locale: Locale = "de"): string {
  if (!date) return "–";
  return date.toLocaleString(DATE_LOCALE[locale], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Für Aufnahme-Bezeichnungsvorschläge: "2026-08-11 20:15" (lokale Zeit, 24h). */
export function formatIsoDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Gage in Euro, deutsche Notation: 400 → "400 €", 1250 → "1.250 €".
 * Bewusst "de-DE" (Punkt als Tausendertrenner) statt "de-AT" — ICU rendert
 * de-AT mit schmalem Leerzeichen ("1 250"), was bei Beträgen ungewohnt wirkt.
 */
export function formatFee(value: number | null | undefined, locale: Locale = "de"): string {
  if (value == null || !Number.isFinite(value)) return "";
  if (locale === "en") {
    return value.toLocaleString(NUMBER_LOCALE.en, {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }
  return `${value.toLocaleString(NUMBER_LOCALE[locale], { maximumFractionDigits: 2 })} €`;
}
