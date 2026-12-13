"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { bands, users, bandMembers, type BandRole } from "@/lib/db/schema";
import { requireSuperAdmin, setPassword, verifyCurrentPassword } from "@/lib/auth";
import { oneOf } from "@/lib/security";
import { getSession } from "@/lib/session";
import { makeInvite } from "@/lib/invites";
import { readLocaleForm, resolveLocale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";
import type { FormState } from "@/lib/actions/auth";
import { getT } from "@/lib/i18n/server";

const asRole = (v: FormDataEntryValue | null): BandRole =>
  v === "admin" || v === "band_admin" ? "band_admin" : "member";

/**
 * Legt eine neue Band an und direkt deren ersten Band-Admin (Konto + aktive
 * Mitgliedschaft mit Rolle band_admin). Weitere Mitglieder nimmt danach der
 * Band-Admin selbst auf.
 */
export async function createBand(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireSuperAdmin();
  const bandName = String(formData.get("bandName") ?? "").trim();
  const adminName = String(formData.get("adminName") ?? "").trim();
  const adminEmail = String(formData.get("adminEmail") ?? "").trim().toLowerCase();
  const adminPassword = String(formData.get("adminPassword") ?? "");

  if (!bandName) return { error: t("superadmin.errors.bandNameRequired") };
  if (!adminName || !adminEmail) return { error: t("superadmin.errors.adminRequired") };
  if (!/^\S+@\S+\.\S+$/.test(adminEmail)) return { error: t("auth.errors.invalidEmail") };
  if (adminPassword.length < 8) return { error: t("members.errors.startPasswordShort") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, adminEmail) });
  if (existing) {
    return {
      error: t("superadmin.errors.accountExists"),
    };
  }

  const [band] = await db
    .insert(bands)
    .values({ name: bandName, calendarToken: crypto.randomBytes(16).toString("hex") })
    .returning({ id: bands.id });

  const [admin] = await db
    .insert(users)
    .values({ name: adminName, email: adminEmail, passwordHash: bcrypt.hashSync(adminPassword, 10) })
    .returning({ id: users.id });

  await db
    .insert(bandMembers)
    .values({ bandId: band.id, userId: admin.id, role: "band_admin" });

  revalidatePath("/verwaltung");
  return { success: t("superadmin.success.bandCreated", { band: bandName, admin: adminName }) };
}

/** Band aktiv/inaktiv schalten (inaktive Bands verschwinden für ihre Mitglieder). */
export async function toggleBandActive(bandId: number) {
  await requireSuperAdmin();
  const band = await db.query.bands.findFirst({ where: eq(bands.id, bandId) });
  if (!band) return;
  await db.update(bands).set({ active: !band.active }).where(eq(bands.id, bandId));
  revalidatePath("/verwaltung");
}

/**
 * Globales Konto sperren/entsperren. Sperrt die Person aus ALLEN Bands aus —
 * die scharfe Variante, die nur der Super-Admin hat.
 */
export async function toggleUserGlobalActive(userId: number) {
  const admin = await requireSuperAdmin();
  if (userId === admin.id) return; // sich selbst nicht aussperren
  const u = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!u) return;
  await db.update(users).set({ active: !u.active }).where(eq(users.id, userId));
  revalidatePath("/verwaltung/nutzer");
}

// ---- Eigenes Super-Admin-Konto -------------------------------------------

export async function updateOwnAccount(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const admin = await requireSuperAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing && existing.id !== admin.id) {
    return { error: t("auth.errors.emailTaken") };
  }
  const newLocale = readLocaleForm(formData);
  await db.update(users).set({ name, email, locale: newLocale })
    .where(eq(users.id, admin.id));
  revalidatePath("/", "layout");
  return { success: createT(resolveLocale(newLocale))("superadmin.success.accountSaved") };
}

export async function changeOwnPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const admin = await requireSuperAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const repeat = String(formData.get("repeat") ?? "");
  const check = verifyCurrentPassword(admin, current);
  if (check === "gesperrt") {
    return { error: t("auth.errors.tooManyAttempts") };
  }
  if (check === "falsch") return { error: t("auth.errors.currentWrong") };
  if (next.length < 8) return { error: t("auth.errors.passwordTooShort") };
  if (next !== repeat) return { error: t("auth.errors.mismatch") };
  const session = await getSession();
  session.sessionVersion = await setPassword(admin.id, next);
  await session.save();
  return { success: t("auth.success.passwordChanged") };
}

// ---- Band bearbeiten ------------------------------------------------------

export async function renameBand(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireSuperAdmin();
  const bandId = Number(formData.get("bandId"));
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: t("superadmin.errors.bandNameRequired") };
  const band = await db.query.bands.findFirst({ where: eq(bands.id, bandId) });
  if (!band) return { error: t("superadmin.errors.bandNotFound") };
  await db.update(bands).set({ name }).where(eq(bands.id, bandId));
  revalidatePath("/verwaltung", "layout");
  return { success: t("superadmin.success.bandRenamed") };
}

// ---- Mitgliedschaften (bandId + userId explizit) --------------------------

/** Nimmt einen bestehenden User in eine Band auf bzw. reaktiviert ihn. */
export async function saAddMembership(bandId: number, userId: number, role: BandRole) {
  await requireSuperAdmin();
  const [band, user] = await Promise.all([
    db.query.bands.findFirst({ where: eq(bands.id, bandId) }),
    db.query.users.findFirst({ where: eq(users.id, userId) }),
  ]);
  if (!band || !user || user.isSuperAdmin) return; // Super-Admins sind nie Bandmitglied
  const vorhanden = await db.query.bandMembers.findFirst({
    where: and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)),
  });
  if (vorhanden) {
    await db
      .update(bandMembers)
      .set({ active: true, role })
      .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  } else {
    await db.insert(bandMembers).values({ bandId, userId, role });
  }
  revalidatePath("/verwaltung", "layout");
}

/** Entfernt einen User aus einer Band (band_members.active = false). */
export async function saRemoveMembership(bandId: number, userId: number) {
  await requireSuperAdmin();
  await db
    .update(bandMembers)
    .set({ active: false })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  revalidatePath("/verwaltung", "layout");
}

export async function saSetMembershipRole(bandId: number, userId: number, role: BandRole) {
  await requireSuperAdmin();
  if (!oneOf(role, bandMembers.role.enumValues)) return;
  await db
    .update(bandMembers)
    .set({ role })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, userId)));
  revalidatePath("/verwaltung", "layout");
}

/**
 * Band-Detail: Person per E-Mail aufnehmen. Bekanntes Konto → sofort Mitglied;
 * unbekannt → Einladungslink für diese Band (zurückgegeben zum Teilen).
 */
export async function saAddMemberByEmail(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const admin = await requireSuperAdmin();
  const bandId = Number(formData.get("bandId"));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = asRole(formData.get("role"));
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("superadmin.errors.inviteEmail") };
  const band = await db.query.bands.findFirst({ where: eq(bands.id, bandId) });
  if (!band) return { error: t("superadmin.errors.bandNotFound") };

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (user) {
    if (user.isSuperAdmin) return { error: t("superadmin.errors.superAdminNoMember") };
    await saAddMembership(bandId, user.id, role);
    return { success: t("superadmin.success.memberAdded", { name: user.name }) };
  }
  const res = await makeInvite(bandId, email, role, admin.id, t);
  if ("error" in res) return { error: res.error };
  return { success: t("superadmin.success.inviteCreated", { url: res.url }) };
}

// ---- Globale Nutzer-Verwaltung -------------------------------------------

export async function createUserGlobal(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireSuperAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const bandIdRaw = String(formData.get("bandId") ?? "").trim();
  const role = asRole(formData.get("role"));
  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };
  if (password.length < 8) return { error: t("members.errors.startPasswordShort") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) return { error: t("auth.errors.emailTaken") };

  const [neu] = await db
    .insert(users)
    .values({ name, email, passwordHash: bcrypt.hashSync(password, 10) })
    .returning({ id: users.id });

  if (bandIdRaw) {
    const bandId = Number(bandIdRaw);
    const band = await db.query.bands.findFirst({ where: eq(bands.id, bandId) });
    if (band) await db.insert(bandMembers).values({ bandId, userId: neu.id, role });
  }

  revalidatePath("/verwaltung/nutzer");
  return { success: t("members.success.created", { name }) };
}

export async function updateUserGlobal(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireSuperAdmin();
  const userId = Number(formData.get("userId"));
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };
  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing && existing.id !== userId) return { error: t("auth.errors.emailTaken") };
  await db.update(users).set({ name, email }).where(eq(users.id, userId));
  revalidatePath("/verwaltung", "layout");
  return { success: t("superadmin.success.accountSaved") };
}

export async function setUserGlobalPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  await requireSuperAdmin();
  const userId = Number(formData.get("userId"));
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: t("members.errors.passwordShort") };
  await setPassword(userId, password);
  revalidatePath("/verwaltung/nutzer");
  return { success: t("members.success.passwordSet") };
}
