import { afterEach, describe, expect, it } from "vitest";
import { getDefaultLocale, pickLocale, resolveLocale } from "@/lib/i18n/config";
import { createT, getDictionary } from "@/lib/i18n/dictionaries";
import { translate, type Dictionary } from "@/lib/i18n/translate";

// Fixture für Platzhalter-/Plural-Mechanik (nicht Teil des echten Wörterbuchs).
const fixture = {
  common: {
    greeting: "Hallo {name}",
    songCount: { one: "{count} Song", other: "{count} Songs" },
  },
} as unknown as Dictionary;
const tf = (locale: "de" | "en", key: string, params?: Record<string, string | number>) =>
  translate(fixture, locale, key as never, params);

const origEnv = process.env.DEFAULT_LOCALE;
afterEach(() => {
  if (origEnv === undefined) delete process.env.DEFAULT_LOCALE;
  else process.env.DEFAULT_LOCALE = origEnv;
});

describe("translate", () => {
  it("ersetzt Platzhalter", () => {
    expect(tf("de", "common.greeting", { name: "Anna" })).toBe("Hallo Anna");
  });
  it("lässt fehlende Platzhalter stehen", () => {
    expect(tf("de", "common.greeting")).toBe("Hallo {name}");
    expect(tf("de", "common.greeting", { other: 1 })).toBe("Hallo {name}");
  });
  it.each([
    [0, "0 Songs"],
    [1, "1 Song"],
    [2, "2 Songs"],
    [1000, "1000 Songs"],
  ])("Mehrzahl %i", (count, out) => {
    expect(tf("en", "common.songCount", { count })).toBe(out);
  });
  it("Plural ohne count → other", () => {
    expect(tf("en", "common.songCount")).toBe("{count} Songs");
  });
  it("unbekannter Schlüssel → Schlüssel", () => {
    expect(tf("de", "common.nope")).toBe("common.nope");
  });
});

describe("createT", () => {
  it("übersetzt mit echten Schlüsseln", () => {
    expect(createT("de")("common.save")).toBe("Speichern");
    expect(createT("en")("common.save")).toBe("Save");
  });
  it("trägt die Sprache", () => expect(createT("en").locale).toBe("en"));
});

describe("Sprachauflösung", () => {
  it.each([
    ["en-US,en;q=0.9,de;q=0.8", "en"],
    ["de-AT", "de"],
    ["fr-FR", "de"],
    ["*", "de"],
    ["", "de"],
    [null, "de"],
    ["de;q=0.1,en;q=0.9", "en"],
    [";;;q=", "de"],
  ])("pickLocale(%s)", (h, out) => {
    delete process.env.DEFAULT_LOCALE;
    expect(pickLocale(h)).toBe(out);
  });
  it.each([
    ["EN", "en"],
    ["en-US", "en"],
    ["fr", "de"],
    [undefined, "de"],
  ])("DEFAULT_LOCALE=%s", (v, out) => {
    if (v === undefined) delete process.env.DEFAULT_LOCALE;
    else process.env.DEFAULT_LOCALE = v;
    expect(getDefaultLocale()).toBe(out);
  });
  it("resolveLocale: unbekannter DB-Wert → Standard", () => {
    delete process.env.DEFAULT_LOCALE;
    expect(resolveLocale("xx")).toBe("de");
    expect(resolveLocale("en-GB")).toBe("en");
  });
});

function leaves(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  return Object.entries(node as object).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}
const names = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();

describe("Wörterbücher", () => {
  it("DE und EN: gleiche Schlüssel, gleiche Platzhalter, keine leeren Texte", () => {
    const de = leaves(getDictionary("de"));
    const en = leaves(getDictionary("en"));
    expect(en.map(([k]) => k)).toEqual(de.map(([k]) => k));
    for (let i = 0; i < de.length; i++) {
      expect(de[i][1].trim(), de[i][0]).not.toBe("");
      expect(en[i][1].trim(), en[i][0]).not.toBe("");
      expect(names(en[i][1]), de[i][0]).toEqual(names(de[i][1]));
    }
  });
});
