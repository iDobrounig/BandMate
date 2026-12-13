"use server";

import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, bandMembers, type BandRole } from "@/lib/db/schema";
import { requireBandAdmin, setPassword } from "@/lib/auth";
import { oneOf } from "@/lib/security";
import { sendTestMail } from "@/lib/mail";
import { saveSettings, readSettingsForm } from "@/lib/notifications";
import { readChannelForm } from "@/lib/notify-channels";
import type { FormState } from "@/lib/actions/auth";
import { getT } from "@/lib/i18n/server";

/** Ist der User Mitglied der Band? (egal ob aktiv) */
async function membershipOf(userId: number, bandId: number) {
  return db.query.bandMembers.findFirst({
    where: and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)),
  });
}

/**
 * Legt ein neues Mitglied direkt an: globales Konto + Mitgliedschaft in der
 * aktiven Band. Für bereits registrierte Personen ist der Einladungslink der
 * richtige Weg (der Band-Admin kennt deren Passwort nicht).
 */
export async function createUser(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { bandId } = await requireBandAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const instrument = String(formData.get("instrument") ?? "").trim();
  const role: BandRole = formData.get("role") === "admin" ? "band_admin" : "member";

  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };
  if (password.length < 8)
    return { error: t("members.errors.startPasswordShort") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) {
    return {
      error: t("members.errors.existingAccount"),
    };
  }

  const [neu] = await db
    .insert(users)
    .values({ name, email, passwordHash: bcrypt.hashSync(password, 10) })
    .returning({ id: users.id });
  await db.insert(bandMembers).values({
    bandId,
    userId: neu.id,
    role,
    instrument: instrument || null,
  });

  revalidatePath("/mitglieder");
  return { success: t("members.success.created", { name }) };
}

/**
 * Bearbeitet ein Bandmitglied: Name/E-Mail (global) und Benachrichtigungen
 * (personenbezogen) sowie das Instrument (bandlokal). Nur für Mitglieder der
 * eigenen Band.
 */
export async function updateUser(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { bandId } = await requireBandAdmin();
  const userId = Number(formData.get("userId"));
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const instrument = String(formData.get("instrument") ?? "").trim();
  const digestEnabled = formData.get("digestEnabled") === "on";

  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };
  if (!(await membershipOf(userId, bandId)))
    return { error: t("members.errors.notMember") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing && existing.id !== userId) {
    return { error: t("auth.errors.emailTaken") };
  }

  await db.update(users).set({ name, email, digestEnabled }).where(eq(users.id, userId));
  await db
    .update(bandMembers)
    .set({ instrument: instrument || null })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  await saveSettings(userId, readSettingsForm(formData));
  // Kanalwahl nur, wenn das Formular sie zeigt (Push am Server aktiv) — sonst
  // bleibt der gespeicherte Wert unverändert.
  const notifyChannel = readChannelForm(formData);
  if (notifyChannel) {
    await db.update(users).set({ notifyChannel }).where(eq(users.id, userId));
  }

  revalidatePath("/", "layout");
  return { success: t("auth.success.profileSaved") };
}

export async function setUserPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { bandId } = await requireBandAdmin();
  const userId = Number(formData.get("userId"));
  const password = String(formData.get("password") ?? "");
  if (password.length < 8)
    return { error: t("members.errors.passwordShort") };
  if (!(await membershipOf(userId, bandId)))
    return { error: t("members.errors.notMember") };
  await setPassword(userId, password);
  revalidatePath("/mitglieder");
  return { success: t("members.success.passwordSet") };
}

/**
 * Nimmt ein Mitglied aus der Band (band_members.active = false) oder wieder auf.
 * Das globale Konto bleibt unangetastet — das ist Sache des Super-Admins.
 */
export async function toggleUserActive(userId: number) {
  const { user: admin, bandId } = await requireBandAdmin();
  if (userId === admin.id) return; // sich selbst nicht aus der Band werfen
  const m = await membershipOf(userId, bandId);
  if (!m) return;
  await db
    .update(bandMembers)
    .set({ active: !m.active })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  revalidatePath("/mitglieder");
}

/** Setzt die bandlokale Rolle (Band-Admin / Mitglied). */
export async function setUserRole(userId: number, role: BandRole) {
  const { user: admin, bandId } = await requireBandAdmin();
  if (userId === admin.id) return; // eigene Admin-Rolle nicht entziehen
  if (!oneOf(role, bandMembers.role.enumValues)) return;
  if (!(await membershipOf(userId, bandId))) return;
  await db
    .update(bandMembers)
    .set({ role })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  revalidatePath("/mitglieder");
}

export async function sendTestEmail(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireBandAdmin();
  const to = String(formData.get("to") ?? "").trim();
  if (!to) return { error: t("settings.smtp.addressRequired") };

  const result = await sendTestMail(to, t);
  if (!result.ok) return { error: result.error };
  return { success: t("settings.smtp.sent", { to }) };
}
