import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import webpush from "web-push";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { saveSubscription } from "@/lib/push-subscriptions";
import { saveSettings } from "@/lib/notifications";
import { deliverNotification, type NotifyOpts } from "@/lib/notify";
import { sendBandMail } from "@/lib/mail";
import { sendToUser } from "@/lib/push";
import { anlegen } from "./helpers/fixtures";
import { TEST_VAPID } from "./helpers/vapid";

vi.mock("web-push", () => ({ default: { sendNotification: vi.fn() } }));
vi.mock("@/lib/mail", () => ({ sendBandMail: vi.fn() }));
vi.mock("@/lib/push", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/push")>();
  return { ...orig, sendToUser: vi.fn(orig.sendToUser) };
});

const push = vi.mocked(webpush.sendNotification);
const mail = vi.mocked(sendBandMail);

type Fixtures = Awaited<ReturnType<typeof anlegen>>;
let f: Fixtures;

const VAPID = TEST_VAPID;

beforeEach(async () => {
  f = await anlegen();
  push.mockReset();
  push.mockResolvedValue({ statusCode: 201, body: "", headers: {} });
  mail.mockReset();
  mail.mockResolvedValue(undefined);
  Object.assign(process.env, VAPID);
});

afterEach(() => {
  for (const k of Object.keys(VAPID)) delete process.env[k];
  delete process.env.DEFAULT_LOCALE;
});

const opts = (over: Partial<NotifyOpts> = {}): NotifyOpts => ({
  kind: "suggestion",
  bandId: f.bandId,
  content: (t) => ({
    subject: t("notify.suggestion.subject", { title: "Wonderwall" }),
    heading: t("notify.suggestion.heading"),
    intro: t("notify.suggestion.intro", { name: "Anna" }),
    highlight: "Wonderwall – Oasis",
    cta: { label: t("notify.suggestion.cta"), url: "/songs/1" },
  }),
  excludeUserId: f.users.anna.id,
  ...over,
});

const geraet = (userId: number, n = userId) =>
  saveSubscription(
    userId,
    { endpoint: `https://fcm.googleapis.com/fcm/send/${n}`, p256dh: "p", auth: "a" },
    "Test"
  );
const kanal = (userId: number, notifyChannel: "beides" | "push" | "mail") =>
  db.update(users).set({ notifyChannel }).where(eq(users.id, userId));
const sprache = (userId: number, locale: string | null) =>
  db.update(users).set({ locale }).where(eq(users.id, userId));
/** Push-Payload je Person (Endpoint endet auf die User-ID, siehe `geraet`). */
const pushAn = (userId: number) => {
  const call = push.mock.calls.find((c) =>
    (c[0] as { endpoint: string }).endpoint.endsWith(`/${userId}`)
  );
  return call ? JSON.parse(String(call[1])) : undefined;
};
/** Mail-Aufruf, der an diese Adresse ging. */
const mailMit = (email: string) => mail.mock.calls.find((c) => c[0].includes(email));
const sortiert = (ids: number[]) => [...ids].sort();
const mailAn = () => (mail.mock.calls[0]?.[0] ?? []).slice().sort();
/** Alle Adressen über alle Mail-Aufrufe (Rückfall-Mails kommen separat). */
const alleMailAdressen = () => mail.mock.calls.flatMap((c) => c[0]).sort();

describe("deliverNotification", () => {
  it("ohne Geräte: exakt wie bisher – alle Empfänger per Mail, kein Push", async () => {
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([]);
    expect(sortiert(r.mail)).toEqual(sortiert([f.users.bert.id, f.users.clara.id]));
    expect(push).not.toHaveBeenCalled();
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mailAn()).toEqual(["bert@test.at", "clara@test.at"].sort());
    expect(mail.mock.calls[0][1]).toMatchObject({
      subject: "Neuer Songvorschlag: Wonderwall",
      heading: "Neuer Songvorschlag",
    });
  });

  it("'beides' mit Gerät: Push und Mail", async () => {
    await geraet(f.users.bert.id);
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([f.users.bert.id]);
    expect(r.mail).toContain(f.users.bert.id);
  });

  it("'push' mit Gerät: nur Push", async () => {
    await geraet(f.users.bert.id);
    await kanal(f.users.bert.id, "push");
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([f.users.bert.id]);
    expect(r.mail).not.toContain(f.users.bert.id);
    expect(mailAn()).toEqual(["clara@test.at"]);
  });

  it("'push', Push scheitert an allen Geräten (410) → Mail-Rückfall", async () => {
    await geraet(f.users.bert.id);
    await kanal(f.users.bert.id, "push");
    push.mockRejectedValue(Object.assign(new Error("gone"), { statusCode: 410 }));
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([]);
    expect(r.mail).toContain(f.users.bert.id);
  });

  it("'mail' mit Gerät: nur Mail", async () => {
    await geraet(f.users.bert.id);
    await kanal(f.users.bert.id, "mail");
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([]);
    expect(r.mail).toContain(f.users.bert.id);
    expect(push).not.toHaveBeenCalled();
  });

  it("Auslöser (excludeUserId) bekommt nichts", async () => {
    await geraet(f.users.anna.id);
    const r = await deliverNotification(opts());
    expect(r.push).not.toContain(f.users.anna.id);
    expect(r.mail).not.toContain(f.users.anna.id);
  });

  it("Matrix 'nie'/'gesammelt' bekommt auf keinem Kanal etwas", async () => {
    await geraet(f.users.bert.id);
    await geraet(f.users.clara.id);
    await saveSettings(f.users.bert.id, { suggestion: "nie" });
    await saveSettings(f.users.clara.id, { suggestion: "gesammelt" });
    const r = await deliverNotification(opts());
    expect(r).toEqual({ push: [], mail: [] });
    expect(push).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });

  it("ohne VAPID: 'push'-Nutzer mit Gerät bekommt Mail", async () => {
    delete process.env.VAPID_PRIVATE_KEY;
    await geraet(f.users.bert.id);
    await kanal(f.users.bert.id, "push");
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([]);
    expect(r.mail).toContain(f.users.bert.id);
    expect(push).not.toHaveBeenCalled();
  });

  it("Ausnahme im Push-Zweig (z.B. DB gesperrt) verhindert die Mail nicht", async () => {
    await geraet(f.users.bert.id);
    await kanal(f.users.bert.id, "push");
    vi.mocked(sendToUser).mockRejectedValueOnce(new Error("SQLITE_BUSY"));
    const r = await deliverNotification(opts());
    expect(r.push).toEqual([]);
    expect(sortiert(r.mail)).toEqual(sortiert([f.users.bert.id, f.users.clara.id]));
    expect(alleMailAdressen()).toEqual(["bert@test.at", "clara@test.at"].sort());
  });

  it("Mail an die Mail-Empfänger wartet nicht auf langsame Pushes", async () => {
    await geraet(f.users.bert.id); // bert: beides
    let freigeben: () => void = () => {};
    vi.mocked(sendToUser).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          freigeben = () => resolve({ delivered: 1, failed: 0, removed: 0 });
        })
    );
    const laufend = deliverNotification(opts());
    await vi.waitFor(() => expect(mail).toHaveBeenCalled());
    expect(alleMailAdressen()).toEqual(["bert@test.at", "clara@test.at"].sort());
    freigeben();
    await laufend;
  });

  it("Push-Titel enthält den Bandnamen der auslösenden Band", async () => {
    await geraet(f.users.bert.id);
    await deliverNotification(opts());
    const payload = JSON.parse(String(push.mock.calls[0][1]));
    expect(payload).toMatchObject({
      title: "BandMate · Testband",
      body: "Anna hat einen neuen Song vorgeschlagen: Wonderwall – Oasis",
      url: "/songs/1",
    });
    expect(push.mock.calls[0][2]).toMatchObject({ TTL: 86400, urgency: "normal" });
  });
});

describe("deliverNotification — Sprache der Empfänger", () => {
  it("gemischte Empfänger: je Sprachgruppe eine Mail und Push in der eigenen Sprache", async () => {
    // bert: keine Sprache gespeichert → Instanz-Standard de; clara: en
    await sprache(f.users.clara.id, "en");
    await geraet(f.users.bert.id);
    await geraet(f.users.clara.id);

    const r = await deliverNotification(opts());

    expect(sortiert(r.push)).toEqual(sortiert([f.users.bert.id, f.users.clara.id]));
    expect(sortiert(r.mail)).toEqual(sortiert([f.users.bert.id, f.users.clara.id]));
    expect(mail).toHaveBeenCalledTimes(2);

    const de = mailMit("bert@test.at")!;
    expect(de[0]).toEqual(["bert@test.at"]);
    expect(de[1]).toMatchObject({
      subject: "Neuer Songvorschlag: Wonderwall",
      heading: "Neuer Songvorschlag",
      cta: { label: "Jetzt anhören und abstimmen", url: "/songs/1" },
    });
    expect(de[2].locale).toBe("de");

    const en = mailMit("clara@test.at")!;
    expect(en[0]).toEqual(["clara@test.at"]);
    expect(en[1]).toMatchObject({
      subject: "New song suggestion: Wonderwall",
      heading: "New song suggestion",
      cta: { label: "Listen and vote now", url: "/songs/1" },
    });
    expect(en[2].locale).toBe("en");

    expect(pushAn(f.users.bert.id)).toMatchObject({
      title: "BandMate · Testband",
      body: "Anna hat einen neuen Song vorgeschlagen: Wonderwall – Oasis",
    });
    expect(pushAn(f.users.clara.id)).toMatchObject({
      title: "BandMate · Testband",
      body: "Anna suggested a new song: Wonderwall – Oasis",
    });
  });

  it("Mail-Rückfall geht in der Sprache der jeweiligen Person raus", async () => {
    await sprache(f.users.clara.id, "en");
    await geraet(f.users.clara.id);
    await kanal(f.users.clara.id, "push");
    push.mockRejectedValue(Object.assign(new Error("gone"), { statusCode: 410 }));

    const r = await deliverNotification(opts());

    expect(r.mail).toContain(f.users.clara.id);
    const en = mailMit("clara@test.at")!;
    expect(en[0]).toEqual(["clara@test.at"]);
    expect(en[1].subject).toBe("New song suggestion: Wonderwall");
  });

  it("DEFAULT_LOCALE=en: Person ohne gespeicherte Sprache bekommt Englisch", async () => {
    process.env.DEFAULT_LOCALE = "en";
    await sprache(f.users.clara.id, "de");

    await deliverNotification(opts());

    expect(mail).toHaveBeenCalledTimes(2);
    expect(mailMit("bert@test.at")![1].subject).toBe("New song suggestion: Wonderwall");
    expect(mailMit("clara@test.at")![1].subject).toBe("Neuer Songvorschlag: Wonderwall");
  });
});
