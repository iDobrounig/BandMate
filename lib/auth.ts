import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  users,
  bands,
  bandMembers,
  pushSubscriptions,
  type User,
  type BandRole,
} from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import { isLimited, record, reset, CURRENT_PASSWORD_LIMIT } from "@/lib/rate-limit";

/** Liefert den eingeloggten, global aktiven User oder null. */
export async function currentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session.userId) return null;
  const user = await db.query.users.findFirst({
    where: eq(users.id, session.userId),
  });
  if (!user || !user.active) return null;
  // Passwort wurde seit diesem Login geändert → Session gilt als abgemeldet.
  // Alte Sessions ohne Feld zählen als 0 (= Default), bleiben also gültig.
  if ((session.sessionVersion ?? 0) !== user.sessionVersion) return null;
  return user;
}

/**
 * Setzt ein neues Passwort und meldet damit alle bestehenden Sessions des
 * Users ab (sessionVersion + 1). Gibt die neue Version zurück — ändert jemand
 * sein EIGENES Passwort, trägt der Aufrufer sie in die eigene Session ein,
 * damit nur die anderen Geräte rausfliegen.
 */
export async function setPassword(
  userId: number,
  plain: string,
  extra: Partial<Pick<User, "resetToken" | "resetTokenExpiresAt">> = {},
  opts: {
    /** Push-Abo des Geräts, an dem das Passwort gerade geändert wird — bleibt. */
    keepPushEndpoint?: string;
  } = {}
): Promise<number> {
  // Abgemeldete Geräte sollen auch keine Push-Nachrichten mehr bekommen
  // (verlorenes oder geteiltes Handy). Nur das aktuelle Gerät bleibt.
  await db
    .delete(pushSubscriptions)
    .where(
      opts.keepPushEndpoint
        ? and(
            eq(pushSubscriptions.userId, userId),
            ne(pushSubscriptions.endpoint, opts.keepPushEndpoint)
          )
        : eq(pushSubscriptions.userId, userId)
    );
  const [row] = await db
    .update(users)
    .set({
      passwordHash: bcrypt.hashSync(plain, 10),
      sessionVersion: sql`${users.sessionVersion} + 1`,
      ...extra,
    })
    .where(eq(users.id, userId))
    .returning({ sessionVersion: users.sessionVersion });
  return row?.sessionVersion ?? 0;
}

/**
 * bcrypt-Hash eines Zufallswerts (einmal pro Prozess erzeugt): Beim Login mit
 * unbekannter Adresse wird trotzdem ein Vergleich gerechnet, damit die
 * Antwortzeit nicht verrät, ob es das Konto gibt.
 */
let dummyHash: string | undefined;

/** Passwortprüfung beim Login — gleiche Laufzeit, ob es den User gibt oder nicht. */
export function checkLoginPassword(user: User | undefined, plain: string): boolean {
  dummyHash ??= bcrypt.hashSync(crypto.randomUUID(), 10);
  const ok = bcrypt.compareSync(plain, user?.passwordHash ?? dummyHash);
  return !!user && user.active && ok;
}

/**
 * Prüft das aktuelle Passwort vor einer Änderung — mit eigenem Rate-Limit pro
 * Konto. Sonst könnte jemand mit einer geklauten Session das Passwort
 * unbegrenzt durchprobieren und das Konto dann dauerhaft übernehmen.
 */
export function verifyCurrentPassword(
  user: User,
  plain: string
): "ok" | "falsch" | "gesperrt" {
  const key = `current-pw:${user.id}`;
  if (isLimited(key, CURRENT_PASSWORD_LIMIT.max)) return "gesperrt";
  if (!bcrypt.compareSync(plain, user.passwordHash)) {
    record(key, CURRENT_PASSWORD_LIMIT.windowMs);
    return "falsch";
  }
  reset(key);
  return "ok";
}

/** Für Seiten/Actions: leitet zu /login um, wenn nicht eingeloggt. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

/** Nur Super-Admin (globale Band-/User-Verwaltung). */
export async function requireSuperAdmin(): Promise<User> {
  const user = await requireUser();
  if (!user.isSuperAdmin) redirect("/");
  return user;
}

export type BandMembershipRow = {
  bandId: number;
  bandName: string;
  calendarToken: string;
  role: BandRole;
  instrument: string | null;
};

/** Aktive Bandmitgliedschaften eines Users (nur aktive Bands), nach Name sortiert. */
export async function fetchMemberships(userId: number): Promise<BandMembershipRow[]> {
  return db
    .select({
      bandId: bandMembers.bandId,
      bandName: bands.name,
      calendarToken: bands.calendarToken,
      role: bandMembers.role,
      instrument: bandMembers.instrument,
    })
    .from(bandMembers)
    .innerJoin(bands, eq(bandMembers.bandId, bands.id))
    .where(
      and(
        eq(bandMembers.userId, userId),
        eq(bandMembers.active, true),
        eq(bands.active, true)
      )
    )
    .orderBy(bands.name);
}

export type BandContext = {
  user: User;
  bandId: number;
  bandName: string;
  calendarToken: string;
  role: BandRole;
  instrument: string | null;
};

/**
 * Der Band-Kontext für alle Inhaltsseiten: eingeloggter User + gewählte Band
 * inkl. bandlokaler Rolle und Instrument. Kümmert sich um alle Weichen:
 * - nicht eingeloggt → /login
 * - Super-Admin ohne Bandmitgliedschaft → /verwaltung
 * - keine (aktive) Mitgliedschaft → /keine-band
 * - genau eine Mitgliedschaft → automatisch aktivieren
 * - mehrere, aber keine/ungültige Wahl → /band-waehlen
 */
export async function requireBandContext(): Promise<BandContext> {
  const user = await requireUser();
  const session = await getSession();
  const memberships = await fetchMemberships(user.id);

  if (memberships.length === 0) {
    redirect(user.isSuperAdmin ? "/verwaltung" : "/keine-band");
  }

  // Nicht hier speichern: Cookies dürfen nur in Server Actions/Route Handlers
  // geschrieben werden, nicht beim Rendern. Die aktive Band wird pro Request
  // aufgelöst; persistiert wird sie ausschließlich beim expliziten Wechsel
  // (setActiveBand). Für Einzel-Band-User ist die Wahl ohnehin eindeutig.
  let chosen = memberships.find((m) => m.bandId === session.activeBandId);
  if (!chosen) {
    if (memberships.length === 1) {
      chosen = memberships[0];
    } else {
      redirect("/band-waehlen");
    }
  }

  return {
    user,
    bandId: chosen.bandId,
    bandName: chosen.bandName,
    calendarToken: chosen.calendarToken,
    role: chosen.role,
    instrument: chosen.instrument,
  };
}

/** Nur Band-Admin der aktiven Band — sonst zurück ins Dashboard. */
export async function requireBandAdmin(): Promise<BandContext> {
  const ctx = await requireBandContext();
  if (ctx.role !== "band_admin") redirect("/");
  return ctx;
}
