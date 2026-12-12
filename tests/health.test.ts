import { describe, it, expect, vi, afterEach } from "vitest";
import { GET } from "@/app/api/health/route";
import { db } from "@/lib/db";

describe("/api/health", () => {
  afterEach(() => vi.restoreAllMocks());

  it("meldet ok, ungecacht, ohne Interna", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: true });
  });

  it("meldet 503, wenn die DB-Abfrage scheitert", async () => {
    vi.spyOn(db, "get").mockImplementation(() => {
      throw new Error("kaputt");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false });
  });
});
