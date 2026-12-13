import { afterEach, describe, expect, it } from "vitest";
import { instrumentSuggestions } from "@/lib/instruments";

describe("instrumentSuggestions", () => {
  const orig = process.env.DEFAULT_LOCALE;
  afterEach(() => {
    if (orig === undefined) delete process.env.DEFAULT_LOCALE;
    else process.env.DEFAULT_LOCALE = orig;
  });

  it("liefert je Sprache die passenden Bezeichnungen", () => {
    expect(instrumentSuggestions("de")).toContain("Gitarre");
    expect(instrumentSuggestions("en")).toContain("Guitar");
    expect(instrumentSuggestions("en")).not.toContain("Gitarre");
  });

  it("folgt ohne Argument DEFAULT_LOCALE (Instanz-Sprache)", () => {
    process.env.DEFAULT_LOCALE = "en";
    expect(instrumentSuggestions()).toContain("Guitar");
    process.env.DEFAULT_LOCALE = "de";
    expect(instrumentSuggestions()).toContain("Gitarre");
  });
});
