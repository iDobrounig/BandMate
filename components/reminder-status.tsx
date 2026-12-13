import { formatDateTime } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";
import type { ReminderStatus } from "@/lib/notifications";
import { IconCalendar } from "@/components/icons";

/**
 * Statuszeile für Admins: verrät einen stillen Ausfall der Termin-Erinnerungen
 * (Cron nicht eingerichtet, Server aus, Script kaputt). Deshalb immer sichtbar —
 * eine Zeile, die nur bei Problemen auftaucht, würde man beim Fehlen nicht
 * vermissen. Entwurf E3.
 */
export function ReminderStatusLine({ status, locale }: { status: ReminderStatus; locale: Locale }) {
  const { lastRunAt, sentCount, errorCount, stale } = status;
  const t = createT(locale);

  const text = !lastRunAt
    ? t("events.reminder.never")
    : t(errorCount > 0 ? "events.reminder.lastRunErrors" : "events.reminder.lastRun", {
        when: formatDateTime(lastRunAt, locale),
        sent: t("events.reminder.mails", { count: sentCount }),
        errors: errorCount,
      });

  return (
    <div
      className={`card flex items-center gap-3 p-3 text-sm ${
        stale
          ? "border-amber-500/50 bg-amber-500/10 text-amber-200"
          : "text-mute"
      }`}
    >
      <IconCalendar className={`size-4 shrink-0 ${stale ? "text-amber-400" : "text-faint"}`} />
      <span className="min-w-0 flex-1">{text}</span>
      {stale && (
        <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-amber-300">
          {t("events.reminder.check")}
        </span>
      )}
    </div>
  );
}
