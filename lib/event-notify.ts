import { formatDate } from "@/lib/format";
import type { EventKind } from "@/lib/db/schema";
import { createT } from "@/lib/i18n/dictionaries";
import type { T } from "@/lib/i18n/translate";

/**
 * Welche Termin-Felder sind eine Benachrichtigung wert?
 * Entwurf: docs/specs/2026-07-23-benachrichtigungen-design.md
 *
 * Datum, Uhrzeit/Load-in, Ort — und bei Gigs zusätzlich Soundcheck- und
 * Auftrittszeit. Alles, was Planung und Anwesenheit betrifft. Titel, Notizen,
 * Setliste, Gage, Kontakt, Anfahrt, Backline lösen bewusst nichts aus: das
 * wäre Kosmetik und der häufigste Grund, warum jemand Benachrichtigungen
 * abdreht.
 *
 * Reine Funktion (kein "use server"), damit sie ohne DB testbar ist.
 */

export type EventNotifyFields = {
  date: string;
  startTime: string | null;
  location: string | null;
  soundcheckTime?: string | null;
  stageTime?: string | null;
};

/**
 * Beschreibt die relevanten Änderungen als „alt → neu"-Zeilen. Leeres Array =
 * nichts Benachrichtigungswürdiges geändert (dann geht keine Mail raus, auch
 * wenn die Checkbox gesetzt war). Bei Gigs heißt die startTime-Zeile „Load-in".
 */
export function describeEventChanges(
  alt: EventNotifyFields,
  neu: EventNotifyFields,
  kind: EventKind = "rehearsal",
  t: T = createT("de")
): string[] {
  const zeilen: string[] = [];
  const zeige = (v: string | null | undefined) => (v && v.trim() ? v : "—");
  const zeit = (v: string | null | undefined) => (v ? t("events.timeAt", { time: v }) : "—");

  if (alt.date !== neu.date) {
    zeilen.push(
      t("events.changes.date", {
        from: formatDate(alt.date, t.locale),
        to: formatDate(neu.date, t.locale),
      })
    );
  }
  if ((alt.startTime ?? "") !== (neu.startTime ?? "")) {
    zeilen.push(
      t(kind === "gig" ? "events.changes.loadIn" : "events.changes.time", {
        from: zeit(alt.startTime),
        to: zeit(neu.startTime),
      })
    );
  }
  if ((alt.location ?? "") !== (neu.location ?? "")) {
    zeilen.push(
      t("events.changes.location", { from: zeige(alt.location), to: zeige(neu.location) })
    );
  }
  if ((alt.soundcheckTime ?? "") !== (neu.soundcheckTime ?? "")) {
    zeilen.push(
      t("events.changes.soundcheck", {
        from: zeit(alt.soundcheckTime),
        to: zeit(neu.soundcheckTime),
      })
    );
  }
  if ((alt.stageTime ?? "") !== (neu.stageTime ?? "")) {
    zeilen.push(
      t("events.changes.stage", { from: zeit(alt.stageTime), to: zeit(neu.stageTime) })
    );
  }
  return zeilen;
}
