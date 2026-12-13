import { describe, it, expect } from "vitest";
import { createT } from "@/lib/i18n/dictionaries";
import { LocalizedError, errorText } from "@/lib/i18n/localized-error";

describe("LocalizedError", () => {
  const err = new LocalizedError("uploads.tooLarge", { max: 20 });

  it("rendert englisch und deutsch über errorText", () => {
    expect(errorText(err, createT("en"), "songs.errors.uploadFailed")).toBe(
      "File is too large (max. 20 MB)."
    );
    expect(errorText(err, createT("de"), "songs.errors.uploadFailed")).toBe(
      "Datei ist zu groß (max. 20 MB)."
    );
  });

  it("message bleibt deutsch", () => {
    expect(err.message).toBe("Datei ist zu groß (max. 20 MB).");
  });

  it("normaler Error liefert seine Meldung, Nicht-Error den Fallback", () => {
    const t = createT("en");
    expect(errorText(new Error("boom"), t, "songs.errors.uploadFailed")).toBe("boom");
    expect(errorText("x", t, "songs.errors.uploadFailed")).toBe("Upload failed.");
  });
});
