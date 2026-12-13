import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatFee, formatIsoDateTime } from "@/lib/format";

describe("formatFee", () => {
  it("formatiert ganze Beträge mit Euro-Zeichen", () => {
    expect(formatFee(400)).toBe("400 €");
  });
  it("nutzt den Tausenderpunkt (de-AT)", () => {
    expect(formatFee(1250)).toBe("1.250 €");
  });
  it("gibt bei null/undefined einen leeren String zurück", () => {
    expect(formatFee(null)).toBe("");
    expect(formatFee(undefined)).toBe("");
  });
  it("behandelt 0 als gültigen Betrag", () => {
    expect(formatFee(0)).toBe("0 €");
  });
});

describe("formatIsoDateTime", () => {
  it("formatiert als YYYY-mm-dd HH:ii (24h)", () => {
    expect(formatIsoDateTime(new Date(2026, 7, 11, 20, 15))).toBe("2026-08-11 20:15");
  });
  it("füllt einstellige Werte mit führender Null", () => {
    expect(formatIsoDateTime(new Date(2026, 0, 5, 9, 5))).toBe("2026-01-05 09:05");
  });
  it("bleibt im 24h-Format auch nachmittags/abends", () => {
    expect(formatIsoDateTime(new Date(2026, 5, 1, 13, 30))).toBe("2026-06-01 13:30");
  });
});

describe("Formatierung je Sprache", () => {
  it("formatDate: de bleibt, en nutzt en-GB", () => {
    expect(formatDate(new Date(2026, 11, 13))).toBe("13.12.2026");
    expect(formatDate(new Date(2026, 11, 13), "en")).toBe("13/12/2026");
  });
  it("formatDateTime: en nutzt en-GB mit 24h", () => {
    expect(formatDateTime(new Date(2026, 11, 13, 20, 15), "en")).toBe("13/12/2026, 20:15");
  });
  it("formatFee: en mit Euro-Zeichen vorn", () => {
    expect(formatFee(1250, "en")).toBe("€1,250");
    expect(formatFee(1250, "de")).toBe("1.250 €");
    expect(formatFee(null, "en")).toBe("");
  });
});
