"use server";

import crypto from "node:crypto";
import { and, eq, gte, max } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  events,
  eventAttendance,
  eventSongs,
  songs,
  setlists,
  type AttendanceStatus,
} from "@/lib/db/schema";
import { requireBandContext } from "@/lib/auth";
import { oneOf } from "@/lib/security";
import { eventAktiv } from "@/lib/db/filters";
import { notifyBand } from "@/lib/notify";
import { describeEventChanges } from "@/lib/event-notify";
import { formatDate } from "@/lib/format";
import type { FormState } from "@/lib/actions/auth";
import { getT } from "@/lib/i18n/server";

const MAX_SERIES_INSTANCES = 30;

/** Gehört ein Termin zur Band? */
async function eventInBand(eventId: number, bandId: number) {
  return db.query.events.findFirst({
    where: and(eq(events.id, eventId), eq(events.bandId, bandId)),
  });
}

/** Setliste-ID nur übernehmen, wenn sie zur Band gehört — sonst null. */
async function sanitizeSetlistId(setlistId: number | null, bandId: number) {
  if (setlistId == null) return null;
  const sl = await db.query.setlists.findFirst({
    where: and(eq(setlists.id, setlistId), eq(setlists.bandId, bandId)),
  });
  return sl ? setlistId : null;
}

function readEventFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const kind = formData.get("kind") === "gig" ? ("gig" as const) : ("rehearsal" as const);
  const date = String(formData.get("date") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const setlistIdRaw = String(formData.get("setlistId") ?? "").trim();
  const setlistId = setlistIdRaw ? Number(setlistIdRaw) : null;

  // Gig-Logistik. Fehlen die Felder (Probe-Termin, Block nicht gerendert),
  // liest FormData sie als leer → null; ein Umschalten Gig→Probe leert sie.
  const t = (key: string) => String(formData.get(key) ?? "").trim() || null;
  const feeRaw = String(formData.get("fee") ?? "").trim();
  const feeNum = feeRaw ? Number(feeRaw) : NaN;

  return {
    title,
    kind,
    date,
    startTime: startTime || null,
    location: location || null,
    notes: notes || null,
    setlistId,
    soundcheckTime: t("soundcheckTime"),
    stageTime: t("stageTime"),
    contactName: t("contactName"),
    contactPhone: t("contactPhone"),
    // Tippfehler soll das Formular nicht blockieren → NaN wird zu null.
    fee: Number.isFinite(feeNum) ? feeNum : null,
    feeExtras: t("feeExtras"),
    travelNotes: t("travelNotes"),
    backlineNotes: t("backlineNotes"),
  };
}

export async function createEvent(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const fields = readEventFields(formData);
  if (!fields.title) return { error: t("events.errors.titleRequired") };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date))
    return { error: t("events.errors.dateRequired") };
  fields.setlistId = await sanitizeSetlistId(fields.setlistId, bandId);

  const repeatWeekly = formData.get("repeatWeekly") === "on";
  const repeatUntil = String(formData.get("repeatUntil") ?? "").trim();
  const sendMail = formData.get("sendMail") === "on";

  // Termindaten (bei Serie: alle Wochen-Instanzen materialisieren)
  const dates: string[] = [fields.date];
  if (repeatWeekly) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(repeatUntil))
      return { error: t("events.errors.repeatUntilRequired") };
    if (repeatUntil <= fields.date)
      return { error: t("events.errors.repeatUntilAfter") };
    const cursor = new Date(`${fields.date}T12:00:00`);
    while (dates.length < MAX_SERIES_INSTANCES) {
      cursor.setDate(cursor.getDate() + 7);
      const iso = cursor.toISOString().slice(0, 10);
      if (iso > repeatUntil) break;
      dates.push(iso);
    }
  }

  const seriesId = dates.length > 1 ? crypto.randomUUID() : null;
  const inserted = await db
    .insert(events)
    .values(
      dates.map((date) => ({
        ...fields,
        bandId,
        date,
        seriesId,
        createdById: user.id,
      }))
    )
    .returning({ id: events.id });

  if (sendMail) {
    const appUrl = process.env.APP_URL ?? "";
    notifyBand({
      kind: "event_new",
      bandId,
      content: (t) => {
        const kind = t(`status.event.${fields.kind}`);
        const datum = (d: string) => formatDate(d, t.locale);
        const when =
          dates.length > 1
            ? t("notify.eventNew.weekly", {
                from: datum(dates[0]),
                to: datum(dates[dates.length - 1]),
                count: dates.length,
              })
            : fields.startTime
              ? t("notify.dateTime", { date: datum(dates[0]), time: fields.startTime })
              : datum(dates[0]);
        return {
          subject: t("notify.eventNew.subject", { title: fields.title, kind }),
          heading: t("notify.eventNew.heading"),
          intro: t("notify.eventNew.intro", { name: user.name }),
          highlight: t("notify.eventNew.highlight", { title: fields.title, kind }),
          details: [
            when,
            fields.location ? t("notify.location", { location: fields.location }) : null,
          ].filter((l): l is string => Boolean(l)),
          cta: { label: t("notify.eventNew.cta"), url: `${appUrl}/termine/${inserted[0].id}` },
        };
      },
      excludeUserId: user.id,
    });
  }

  revalidatePath("/", "layout");
  redirect(dates.length > 1 ? "/termine" : `/termine/${inserted[0].id}`);
}

export async function updateEvent(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const eventId = Number(formData.get("eventId"));
  const fields = readEventFields(formData);
  if (!fields.title) return { error: t("events.errors.titleRequired") };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date))
    return { error: t("events.errors.dateRequired") };
  fields.setlistId = await sanitizeSetlistId(fields.setlistId, bandId);

  // Alten Stand VOR dem Speichern lesen, damit die Mail „alt → neu" nennen kann.
  const alt = await eventInBand(eventId, bandId);
  if (!alt) return { error: t("events.errors.notFound") };

  await db.update(events).set(fields).where(and(eq(events.id, eventId), eq(events.bandId, bandId)));

  const sendMail = formData.get("sendMail") === "on";
  if (sendMail && alt) {
    // Nur benachrichtigen, wenn sich Datum/Load-in/Ort/Soundcheck/Auftritt geändert hat.
    // (Die Prüfung ist sprachunabhängig; die Zeilen baut jede Sprachgruppe selbst.)
    if (describeEventChanges(alt, fields, fields.kind).length > 0) {
      notifyBand({
        kind: "event_changed",
        bandId,
        content: (t) => {
          const kind = t(`status.event.${fields.kind}`);
          return {
            subject: t("notify.eventChanged.subject", { title: fields.title, kind }),
            heading: t("notify.eventChanged.heading"),
            intro: t("notify.eventChanged.intro", { name: user.name, title: fields.title }),
            details: describeEventChanges(alt, fields, fields.kind, t),
            cta: {
              label: t("notify.eventChanged.cta"),
              url: `${process.env.APP_URL ?? ""}/termine/${eventId}`,
            },
          };
        },
        excludeUserId: user.id,
      });
    }
  }

  revalidatePath("/", "layout");
  redirect(`/termine/${eventId}`);
}

/**
 * Uhrzeit/Ort/Notiz für alle KÜNFTIGEN Termine einer Serie auf einmal ändern.
 * Titel und Datum bleiben Sache des Einzeltermins. Anders als beim Löschen der
 * ganzen Serie (das bewusst keine Datumsgrenze kennt) bleiben bereits
 * stattgefundene Termine der Serie unangetastet.
 */
export async function updateEventSeries(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const eventId = Number(formData.get("eventId"));
  const startTime = String(formData.get("startTime") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  const event = await eventInBand(eventId, bandId);
  if (!event) return { error: t("events.errors.notFound") };
  if (!event.seriesId) return { error: t("events.errors.notInSeries") };

  const today = new Date().toISOString().slice(0, 10);
  await db
    .update(events)
    .set({ startTime, location, notes })
    .where(
      and(
        eq(events.seriesId, event.seriesId),
        eq(events.bandId, bandId),
        gte(events.date, today),
        eventAktiv
      )
    );

  const sendMail = formData.get("sendMail") === "on";
  if (sendMail) {
    const vorher = { date: event.date, startTime: event.startTime, location: event.location };
    const nachher = { date: event.date, startTime, location };
    if (describeEventChanges(vorher, nachher, event.kind).length > 0) {
      notifyBand({
        kind: "event_changed",
        bandId,
        content: (t) => {
          const kind = t(`status.event.${event.kind}`);
          return {
            subject: t("notify.seriesChanged.subject", { title: event.title, kind }),
            heading: t("notify.seriesChanged.heading"),
            intro: t("notify.seriesChanged.intro", { name: user.name, title: event.title }),
            details: describeEventChanges(vorher, nachher, event.kind, t),
            cta: {
              label: t("notify.seriesChanged.cta"),
              url: `${process.env.APP_URL ?? ""}/termine/${eventId}`,
            },
          };
        },
        excludeUserId: user.id,
      });
    }
  }

  revalidatePath("/", "layout");
  redirect(`/termine/${eventId}`);
}

export async function deleteEvent(eventId: number, scope: "single" | "series") {
  const { user, bandId } = await requireBandContext();
  const event = await eventInBand(eventId, bandId);
  if (!event) return;
  // Identischer Zeitstempel für die ganze Serie — daran erkennt der Papierkorb,
  // was gesammelt weggeworfen wurde, und zeigt einen Eintrag statt zwölf.
  const geloescht = { deletedAt: new Date(), deletedById: user.id };
  if (scope === "series" && event.seriesId) {
    await db
      .update(events)
      .set(geloescht)
      .where(and(eq(events.seriesId, event.seriesId), eq(events.bandId, bandId)));
  } else {
    await db.update(events).set(geloescht).where(and(eq(events.id, eventId), eq(events.bandId, bandId)));
  }
  revalidatePath("/", "layout");
  redirect(`/termine?undo=event:${eventId}`);
}

/** Song auf die Probe-Agenda eines Termins setzen. */
export async function addSongToEvent(eventId: number, songId: number) {
  const { bandId } = await requireBandContext();
  // Sowohl Termin als auch Song müssen zur Band gehören.
  if (!(await eventInBand(eventId, bandId))) return;
  const song = await db.query.songs.findFirst({
    where: and(eq(songs.id, songId), eq(songs.bandId, bandId)),
  });
  if (!song) return;
  const [row] = await db
    .select({ maxPos: max(eventSongs.position) })
    .from(eventSongs)
    .where(eq(eventSongs.eventId, eventId));
  await db.insert(eventSongs).values({
    eventId,
    songId,
    position: (row?.maxPos ?? 0) + 1,
  });
  revalidatePath(`/termine/${eventId}`);
}

export async function removeEventSong(eventSongId: number) {
  const { bandId } = await requireBandContext();
  const row = await db.query.eventSongs.findFirst({
    where: eq(eventSongs.id, eventSongId),
  });
  if (!row) return;
  if (!(await eventInBand(row.eventId, bandId))) return;
  await db.delete(eventSongs).where(eq(eventSongs.id, eventSongId));
  revalidatePath(`/termine/${row.eventId}`);
}

export async function setAttendance(
  eventId: number,
  status: AttendanceStatus,
  comment?: string
) {
  const { user, bandId } = await requireBandContext();
  if (!oneOf(status, eventAttendance.status.enumValues)) return;
  if (!(await eventInBand(eventId, bandId))) return;
  const note = typeof comment === "string" ? comment.trim().slice(0, 500) || null : null;
  await db
    .insert(eventAttendance)
    .values({ eventId, userId: user.id, status, comment: note })
    .onConflictDoUpdate({
      target: [eventAttendance.eventId, eventAttendance.userId],
      set: { status, comment: note },
    });
  revalidatePath("/", "layout");
}
