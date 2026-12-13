import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { localeForNewAccount, readLocaleForm } from "@/lib/i18n/config";
import { anlegen, leeren } from "./helpers/fixtures";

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
  beforeEach(async () => {
    await leeren();
  });
  it("Fixture-User haben locale null; Wert lässt sich setzen und lesen", async () => {
    const f = await anlegen();
    const all = await db.select().from(users);
    expect(all.length).toBeGreaterThan(0);
    for (const u of all) expect(u.locale).toBeNull();
    const id = all[0].id;
    await db.update(users).set({ locale: "en" }).where(eq(users.id, id));
    const [u] = await db.select().from(users).where(eq(users.id, id));
    expect(u.locale).toBe("en");
    void f;
  });
});
