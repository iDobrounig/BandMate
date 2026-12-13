import nodemailer, { type TransportOptions } from "nodemailer";
import { buildEmailHtml, buildEmailText } from "@/lib/email-template";
import type { T } from "@/lib/i18n/translate";

const smtpConfigured = Boolean(process.env.SMTP_HOST);

function transporter(extra?: TransportOptions) {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    // Knappe Timeouts: ohne diese hängt ein zickender Server (kein Greeting)
    // bis zu 2 Minuten am Default. So scheitert ein Versuch nach Sekunden und
    // der Wiederholungsversuch (frische Verbindung) kann greifen.
    connectionTimeout: 10_000,
    greetingTimeout: 8_000,
    socketTimeout: 20_000,
    ...extra,
  } as TransportOptions);
}

/**
 * Ein wiederverwendbarer Versender für viele Einzelmails (Erinnerungen,
 * Digest). Hält EINE gepoolte Verbindung offen, statt sie pro Empfänger neu
 * aufzubauen — genau das führte im Test zu „Greeting never received", wenn
 * schnell hintereinander frische Verbindungen geöffnet wurden.
 *
 * `close()` am Ende nicht vergessen, sonst hängt der Prozess an der offenen
 * Verbindung. Wirft beim Anlegen, wenn kein SMTP konfiguriert ist.
 */
export function createBatchMailer() {
  if (!smtpConfigured) throw new Error("SMTP nicht konfiguriert");
  const t = transporter({ pool: true, maxConnections: 1 } as TransportOptions);
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER;
  return {
    /** `tr` = Übersetzer in der Sprache der Empfängerin (für die festen Mail-Texte). */
    async send(toEmail: string, subject: string, content: MailContent, tr: T) {
      await t.sendMail({
        from,
        to: toEmail,
        subject: `[BandMate] ${subject}`,
        text: buildEmailText(content),
        html: buildEmailHtml({ ...content, preheader: content.intro }, tr),
      });
    },
    close() {
      t.close();
    },
  };
}

export type BatchMailer = ReturnType<typeof createBatchMailer>;

/**
 * Eine Band-Mail an viele Empfänger (BCC) — der Mail-Zweig von notifyBand()
 * (lib/notify.ts). Wer was bekommt, entscheidet der Aufrufer.
 *
 * Wirft nie: Fehler werden geloggt (fire-and-forget wie bisher). Für die
 * zeitgesteuerten Mails (Erinnerungen, Digest) gilt das NICHT — die nutzen
 * createBatchMailer, warten auf das Ergebnis und schreiben es ins Versand-Log.
 *
 * Alle Empfänger einer Mail teilen sich eine Sprache (`t`) — notifyBand()
 * schickt je Sprachgruppe eine eigene Mail.
 */
export async function sendBandMail(
  emails: string[],
  content: MailContent & { subject: string },
  t: T
): Promise<void> {
  if (emails.length === 0) return;
  if (!smtpConfigured) {
    console.log(`[mail deaktiviert] ${content.subject}`);
    return;
  }
  const mail = {
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
    bcc: emails,
    subject: `[BandMate] ${content.subject}`,
    text: buildEmailText(content),
    html: buildEmailHtml({ ...content, preheader: content.intro }, t),
  };
  try {
    // Ein Versuch, bei transientem Zicken (z.B. „Greeting never received")
    // ein zweiter nach kurzer Pause — wie im Erinnerungslauf.
    const t = transporter();
    try {
      await t.sendMail(mail);
    } catch {
      await new Promise((r) => setTimeout(r, 750));
      await t.sendMail(mail);
    }
  } catch (err) {
    console.error("E-Mail-Versand fehlgeschlagen:", err);
  }
}

export type MailContent = {
  heading: string;
  intro: string;
  highlight?: string;
  details?: string[];
  quote?: string;
  cta?: { label: string; url: string };
};

export function isSmtpConfigured(): boolean {
  return smtpConfigured;
}

/**
 * Prüft die SMTP-Verbindung und verschickt eine echte Test-Mail.
 * Für die Admin-Diagnose auf /mitglieder — wirft nie, liefert stattdessen
 * ein Ergebnis-Objekt mit Klartext-Fehlermeldung. Mail und Fehlertext in der
 * Sprache der auslösenden Person (`t`).
 */
export async function sendTestMail(
  toEmail: string,
  t: T
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!smtpConfigured) {
    return { ok: false, error: t("mail.test.notConfigured") };
  }
  try {
    const tr = transporter();
    await tr.verify();
    const content = {
      heading: t("mail.test.heading"),
      intro: t("mail.test.intro"),
    };
    await tr.sendMail({
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
      to: toEmail,
      subject: `[BandMate] ${content.heading}`,
      text: buildEmailText(content),
      html: buildEmailHtml({ ...content, preheader: content.intro }, t),
    });
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: t("mail.test.smtpError", { message }) };
  }
}

/**
 * Verschickt den Passwort-Reset-Link an eine einzelne Adresse. Wirft nie —
 * Fehler werden geloggt, der Aufrufer (requestPasswordReset) ignoriert das
 * Ergebnis bewusst, um kein Timing-/Fehler-Seitenkanal-Leck über die
 * Existenz eines Accounts zu erzeugen. `t` = Sprache der Kontoinhaberin.
 */
export async function sendPasswordResetMail(
  toEmail: string,
  resetUrl: string,
  t: T
): Promise<void> {
  if (!smtpConfigured) {
    console.log(`[mail deaktiviert] Passwort-Reset für ${toEmail}`);
    return;
  }
  try {
    const content = {
      heading: t("mail.reset.heading"),
      intro: t("mail.reset.intro"),
      cta: { label: t("mail.reset.cta"), url: resetUrl },
    };
    await transporter().sendMail({
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
      to: toEmail,
      subject: `[BandMate] ${content.heading}`,
      text: buildEmailText(content),
      html: buildEmailHtml({ ...content, preheader: content.intro }, t),
    });
  } catch (err) {
    console.error("Passwort-Reset-Mail fehlgeschlagen:", err);
  }
}
