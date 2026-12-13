import { describe, expect, it } from "vitest";
import { findGermanLiterals } from "@/scripts/i18n-check";

describe("findGermanLiterals", () => {
  it("meldet deutschen JSX-Text", () => {
    const r = findGermanLiterals("<p>Bitte anmelden</p>");
    expect(r).toHaveLength(1);
    expect(r[0].line).toBe(1);
    expect(r[0].text).toContain("Bitte anmelden");
  });

  it("meldet deutsche Strings mit Umlaut", () => {
    const r = findGermanLiterals('const a = 1;\nreturn { error: "Ungültige E-Mail" };');
    expect(r).toHaveLength(1);
    expect(r[0].line).toBe(2);
  });

  it("prüft Wörter ohne Beachtung der Groß-/Kleinschreibung, nur ganze Wörter", () => {
    expect(findGermanLiterals('x = "Nicht gefunden";')).toHaveLength(1);
    expect(findGermanLiterals('x = "Datei fehlt";')).toHaveLength(1);
    expect(findGermanLiterals('x = "seite";')).toHaveLength(1);
    expect(findGermanLiterals('x = "/termine/edit";')).toHaveLength(0);
  });

  it("ignoriert Variablennamen in Template-Platzhaltern", () => {
    expect(findGermanLiterals("x = `/termine/${termin.id}`;")).toHaveLength(0);
    expect(findGermanLiterals("x = `Noch ${termin.id}`;")).toHaveLength(1);
  });

  it("meldet Strings in Backticks und einfachen Anführungszeichen", () => {
    expect(findGermanLiterals("x = `Noch nichts da`;")).toHaveLength(1);
    expect(findGermanLiterals("x = 'Speichern';")).toHaveLength(1);
  });

  it("ignoriert Kommentare, console-Zeilen und t()-Aufrufe", () => {
    const src = [
      "// Übersetzung",
      "/* Löschen */",
      "/**",
      " * Bitte nicht melden",
      " */",
      '{/* Abbrechen */}',
      'console.log("Fehler beim Löschen");',
      't("auth.login")',
      '<p>{t("auth.login")}</p>',
      'const url = "https://example.com"; // Löschen',
    ].join("\n");
    expect(findGermanLiterals(src)).toEqual([]);
  });

  it("meldet auch nach einem Kommentar weiter", () => {
    const r = findGermanLiterals('/* x */ const a = "Löschen";');
    expect(r).toHaveLength(1);
  });

  it("ignoriert englischen Text und Pfade", () => {
    expect(findGermanLiterals('<a href="/termine">Save</a>')).toEqual([]);
  });
});
