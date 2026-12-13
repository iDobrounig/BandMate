import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { localeForNewAccount, readLocaleForm } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";
import { updateProfile } from "@/lib/actions/auth";
import { anlegen } from "./helpers/fixtures";

// updateProfile braucht Session/Cache — nur die Auflösung des Nutzers wird ersetzt.
const ctx = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  requireBandContext: vi.fn(async () => ctx.current),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
// Außerhalb eines Requests gibt es keine Anfrage-Sprache — Meldungen auf Deutsch.
vi.mock("@/lib/i18n/server", async () => {
  const { createT } = await import("@/lib/i18n/dictionaries");
  return { getT: async () => createT("de"), getLocale: async () => "de" };
});

const origEnv = process.env.DEFAULT_LOCALE;
afterEach(() => {
  if (origEnv === undefined) delete process.env.DEFAULT_LOCALE;
  else process.env.DEFAULT_LOCALE = origEnv;
});

describe("localeForNewAccount", () => {
  it("speichert nur Abweichungen vom Instanz-Standard", () => {
    delete process.env.DEFAULT_LOCALE;
    expect(localeForNewAccount("en")).toBe("en");
    expect(localeForNewAccount("de")).toBeNull();
  });
  it("folgt DEFAULT_LOCALE", () => {
    process.env.DEFAULT_LOCALE = "en";
    expect(localeForNewAccount("en")).toBeNull();
    expect(localeForNewAccount("de")).toBe("de");
  });
});

describe("readLocaleForm", () => {
  const fd = (v?: string) => {
    const f = new FormData();
    if (v !== undefined) f.set("locale", v);
    return f;
  };
  it("leer → null, gültig → Sprache, unbekannt → null", () => {
    expect(readLocaleForm(fd(""))).toBeNull();
    expect(readLocaleForm(fd("en"))).toBe("en");
    expect(readLocaleForm(fd("de"))).toBe("de");
    expect(readLocaleForm(fd("fr"))).toBeNull();
    expect(readLocaleForm(fd())).toBeNull();
  });
});

describe("users.locale", () => {
  let f: Awaited<ReturnType<typeof anlegen>>;
  beforeEach(async () => {
    f = await anlegen();
  });
  it("Fixture-User haben locale null; Wert lässt sich setzen und lesen", async () => {
    const all = await db.select().from(users);
    expect(all.length).toBeGreaterThan(0);
    for (const u of all) expect(u.locale).toBeNull();
    const id = all[0].id;
    await db.update(users).set({ locale: "en" }).where(eq(users.id, id));
    const [u] = await db.select().from(users).where(eq(users.id, id));
    expect(u.locale).toBe("en");
  });

  it("updateProfile speichert die gewählte Sprache und setzt auf Standard zurück", async () => {
    const [user] = await db.select().from(users).where(eq(users.email, "anna@test.at"));
    ctx.current = { user, bandId: f.band.id };
    const submit = (locale: string) => {
      const fd = new FormData();
      fd.set("name", user.name);
      fd.set("email", user.email);
      fd.set("locale", locale);
      return updateProfile({}, fd);
    };
    const read = async () =>
      (await db.select().from(users).where(eq(users.id, user.id)))[0].locale;
    const en = await submit("en");
    expect(en.error).toBeUndefined();
    expect(en.success).toBe("Profile saved.");
    expect(await read()).toBe("en");
    // Wechsel zurück: Bestätigung wieder in der (neuen) Sprache Deutsch
    ctx.current = { user: { ...user, locale: "en" }, bandId: f.band.id };
    const de = await submit("de");
    expect(de.success).toBe(createT("de")("auth.success.profileSaved"));
    expect(await read()).toBe("de");
    await submit("");
    expect(await read()).toBeNull();
    await submit("fr");
    expect(await read()).toBeNull();
  });
});
