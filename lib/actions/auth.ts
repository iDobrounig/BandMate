"use server";

import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, bandMembers } from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import {
  requireUser,
  requireBandContext,
  setPassword,
  checkLoginPassword,
  verifyCurrentPassword,
} from "@/lib/auth";
import { safeNextPath, hashToken } from "@/lib/security";
import { sendPasswordResetMail } from "@/lib/mail";
import { clientIp, isLimited, record, reset, LOGIN_LIMIT, RESET_LIMIT } from "@/lib/rate-limit";
import { saveSettings, readSettingsForm } from "@/lib/notifications";
import { readLocaleForm, resolveLocale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";
import { getT } from "@/lib/i18n/server";
import { readChannelForm } from "@/lib/notify-channels";

export type FormState = { error?: string; success?: string };

export async function login(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: t("auth.errors.credentialsRequired") };
  }
  // Gezählt werden nur Fehlversuche — pro Adresse (gezieltes Raten) und pro IP
  // (viele Adressen durchprobieren). Erfolgreicher Login setzt die Adresse zurück.
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${await clientIp()}`;
  if (isLimited(emailKey, LOGIN_LIMIT.perEmail) || isLimited(ipKey, LOGIN_LIMIT.perIp)) {
    return { error: t("auth.errors.tooManyAttempts") };
  }
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!checkLoginPassword(user, password) || !user) {
    record(emailKey, LOGIN_LIMIT.windowMs);
    record(ipKey, LOGIN_LIMIT.windowMs);
    return { error: t("auth.errors.wrongCredentials") };
  }
  reset(emailKey);
  const session = await getSession();
  session.userId = user.id;
  session.sessionVersion = user.sessionVersion;
  await session.save();
  // Nur interne Pfade zulassen (kein Open-Redirect).
  redirect(safeNextPath(formData.get("next")));
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}

export async function updateProfile(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const instrument = String(formData.get("instrument") ?? "").trim();
  const digestEnabled = formData.get("digestEnabled") === "on";
  const newLocale = readLocaleForm(formData);

  if (!name || !email) return { error: t("auth.errors.nameEmailRequired") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: t("auth.errors.invalidEmail") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing && existing.id !== user.id) {
    return { error: t("auth.errors.emailTaken") };
  }

  // Name/E-Mail/Digest sind global; das Instrument gehört zur aktiven Band.
  await db
    .update(users)
    .set({ name, email, digestEnabled, locale: newLocale })
    .where(eq(users.id, user.id));
  await db
    .update(bandMembers)
    .set({ instrument: instrument || null })
    .where(and(eq(bandMembers.bandId, bandId), eq(bandMembers.userId, user.id)));
  await saveSettings(user.id, readSettingsForm(formData));
  // Kanalwahl nur, wenn das Formular sie zeigt (Push am Server aktiv) — sonst
  // bleibt der gespeicherte Wert unverändert.
  const notifyChannel = readChannelForm(formData);
  if (notifyChannel) {
    await db.update(users).set({ notifyChannel }).where(eq(users.id, user.id));
  }

  revalidatePath("/", "layout");
  // Bestätigung gleich in der neu gewählten Sprache.
  return { success: createT(resolveLocale(newLocale))("auth.success.profileSaved") };
}

export async function changePassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const repeat = String(formData.get("repeat") ?? "");
  const check = verifyCurrentPassword(user, current);
  if (check === "gesperrt") {
    return { error: t("auth.errors.tooManyAttempts") };
  }
  if (check === "falsch") return { error: t("auth.errors.currentWrong") };
  if (next.length < 8) {
    return { error: t("auth.errors.passwordTooShort") };
  }
  if (next !== repeat) {
    return { error: t("auth.errors.mismatch") };
  }
  // Andere Geräte abmelden, dieses angemeldet lassen — auch sein Push-Abo.
  const pushEndpoint = String(formData.get("pushEndpoint") ?? "").slice(0, 1000);
  const session = await getSession();
  session.sessionVersion = await setPassword(
    user.id,
    next,
    {},
    { keepPushEndpoint: pushEndpoint || undefined }
  );
  await session.save();
  return { success: t("auth.success.passwordChanged") };
}

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 Stunde

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const generic: FormState = {
    success: t("auth.success.resetRequested"),
  };
  if (!email) return generic;

  // Schutz vor Mail-Bomben gegen eine bekannte Adresse. Bei Überschreitung
  // dieselbe neutrale Antwort — sonst verriete die Meldung, welche Adressen
  // existieren.
  const emailKey = `reset:email:${email}`;
  const ipKey = `reset:ip:${await clientIp()}`;
  if (isLimited(emailKey, RESET_LIMIT.perEmail) || isLimited(ipKey, RESET_LIMIT.perIp)) {
    console.log("[passwort-vergessen] Rate-Limit erreicht — keine Mail verschickt.");
    return generic;
  }
  record(emailKey, RESET_LIMIT.windowMs);
  record(ipKey, RESET_LIMIT.windowMs);

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !user.active) {
    console.log("[passwort-vergessen] Keine aktive Adresse gefunden.");
    return generic;
  }

  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await db
    .update(users)
    // Nur der Hash liegt in der DB; der Klartext-Token steht ausschließlich im Mail-Link.
    .set({ resetToken: hashToken(token), resetTokenExpiresAt: expiresAt })
    .where(eq(users.id, user.id));

  const resetUrl = `${process.env.APP_URL ?? ""}/passwort-zuruecksetzen?token=${token}`;
  // Sprache der Kontoinhaberin, nicht die des (evtl. fremden) Browsers.
  await sendPasswordResetMail(user.email, resetUrl, createT(resolveLocale(user.locale)));

  return generic;
}

export async function resetPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const token = String(formData.get("token") ?? "");
  const next = String(formData.get("next") ?? "");
  const repeat = String(formData.get("repeat") ?? "");

  if (!token) return { error: t("auth.errors.invalidLink") };

  const user = await db.query.users.findFirst({
    where: eq(users.resetToken, hashToken(token)),
  });
  if (
    !user ||
    !user.resetTokenExpiresAt ||
    user.resetTokenExpiresAt.getTime() < Date.now()
  ) {
    return { error: t("auth.errors.invalidLinkRetry") };
  }
  if (next.length < 8) {
    return { error: t("auth.errors.passwordTooShort") };
  }
  if (next !== repeat) {
    return { error: t("auth.errors.mismatch") };
  }

  await setPassword(user.id, next, { resetToken: null, resetTokenExpiresAt: null });

  return { success: t("auth.success.passwordReset") };
}
