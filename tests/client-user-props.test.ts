import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

// Client-Komponenten dürfen keinen kompletten User-Datensatz als Prop
// bekommen: Alles, was an eine Client-Komponente geht, landet serialisiert
// im Browser — inklusive passwordHash und resetToken. Nur benötigte Felder
// übergeben (z.B. Pick<User, "name" | "email">).
const ROOT = resolve(__dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/** Erkennt eine Prop/Variable vom Typ `User` (nicht Pick<User, …> o.ä.). */
function hasFullUserProp(src: string): boolean {
  return /:\s*User\s*[;,)\n|\][]/.test(src);
}

describe("Keine kompletten User-Datensätze in Client-Komponenten", () => {
  it("erkennt den Fehler und lässt Pick<User, …> durch", () => {
    expect(hasFullUserProp("  user: User;\n")).toBe(true);
    expect(hasFullUserProp("  users: User[];\n")).toBe(true);
    expect(hasFullUserProp('  user: Pick<User, "name">;\n')).toBe(false);
  });

  it("keine Client-Komponente erwartet einen kompletten User", () => {
    const offenders = ["app", "components"]
      .flatMap((d) => walk(join(ROOT, d)))
      .filter((f) => {
        const src = readFileSync(f, "utf8");
        return /^["']use client["']/m.test(src) && hasFullUserProp(src);
      })
      .map((f) => relative(ROOT, f));
    expect(offenders).toEqual([]);
  });
});
