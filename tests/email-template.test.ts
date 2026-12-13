import { afterEach, describe, expect, it } from "vitest";
import { buildEmailHtml } from "@/lib/email-template";
import { createT } from "@/lib/i18n/dictionaries";

const inhalt = { heading: "H", intro: "I", preheader: "I" };

afterEach(() => {
  delete process.env.APP_URL;
});

describe("buildEmailHtml", () => {
  it("Deutsch: lang=de und deutsche Fußzeile (wie bisher)", () => {
    process.env.APP_URL = "https://band.example.com";
    const html = buildEmailHtml(inhalt, createT("de"));
    expect(html).toContain('<html lang="de">');
    expect(html).toContain("BandMate · Internes Band-Dashboard<br>");
    expect(html).toContain(">Benachrichtigungen verwalten</a>");
  });

  it("Englisch: lang=en und englische Fußzeile", () => {
    process.env.APP_URL = "https://band.example.com";
    const html = buildEmailHtml(inhalt, createT("en"));
    expect(html).toContain('<html lang="en">');
    expect(html).toContain("BandMate · Internal band dashboard<br>");
    expect(html).toContain(">Manage notifications</a>");
    expect(html).not.toMatch(/Benachrichtigungen|Internes/);
  });
});
