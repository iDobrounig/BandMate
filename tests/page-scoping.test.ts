import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

// Mandanten-Netz für Seiten: Alles unter app/(app) gehört zu einer Band.
// Seiten dürfen sich nicht mit requireUser() begnügen (das liefert keine
// bandId), und jede Datei, die die DB direkt abfragt, muss nach bandId
// filtern. Sonst liest ein Mitglied von Band A per ID Daten von Band B.
const ROOT = resolve(__dirname, "..");
const APP = join(ROOT, "app/(app)");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

const files = walk(APP);
const rel = (p: string) => relative(ROOT, p);

describe("Band-Scoping der Seiten unter app/(app)", () => {
  it("findet überhaupt Seiten", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("keine Seite nutzt requireUser() statt eines Band-Guards", () => {
    const offenders = files
      .filter((f) => /\brequireUser\s*\(/.test(readFileSync(f, "utf8")))
      .map(rel);
    expect(offenders).toEqual([]);
  });

  it("jede Datei mit direkter DB-Abfrage filtert nach bandId", () => {
    const offenders = files
      .filter((f) => {
        const src = readFileSync(f, "utf8");
        return /from "@\/lib\/db"/.test(src) && !/\bbandId\b/.test(src);
      })
      .map(rel);
    expect(offenders).toEqual([]);
  });
});
