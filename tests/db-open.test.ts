import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openSqlite, withBusyRetry } from "@/lib/db";

/**
 * Regression: `next build` lädt lib/db in mehreren Worker-Prozessen parallel.
 * Auf einer FRISCHEN DB (Docker-Build, Erstinstallation) scheiterte das
 * Umschalten auf WAL sporadisch mit SQLITE_BUSY — SQLite ruft dabei zur
 * Deadlock-Vermeidung den Busy-Handler nicht auf, busy_timeout hilft also
 * nicht. Deshalb ein kurzer Retry.
 */
function busyError(code = "SQLITE_BUSY") {
  return Object.assign(new Error("database is locked"), { code });
}

describe("withBusyRetry", () => {
  it("wiederholt bei SQLITE_BUSY, bis es klappt", () => {
    let calls = 0;
    const result = withBusyRetry(() => {
      calls++;
      if (calls < 3) throw busyError();
      return "ok";
    }, 5, 1);
    expect(result).toBe("ok");
    expect(calls).toBe(3);
  });

  it("zählt auch Unterarten wie SQLITE_BUSY_RECOVERY als busy", () => {
    let calls = 0;
    withBusyRetry(() => {
      if (++calls === 1) throw busyError("SQLITE_BUSY_RECOVERY");
    }, 5, 1);
    expect(calls).toBe(2);
  });

  it("wirft andere Fehler sofort weiter", () => {
    let calls = 0;
    expect(() =>
      withBusyRetry(() => {
        calls++;
        throw Object.assign(new Error("kaputt"), { code: "SQLITE_CORRUPT" });
      }, 5, 1)
    ).toThrow("kaputt");
    expect(calls).toBe(1);
  });

  it("gibt nach der letzten Wiederholung auf", () => {
    let calls = 0;
    expect(() =>
      withBusyRetry(() => {
        calls++;
        throw busyError();
      }, 4, 1)
    ).toThrow("database is locked");
    expect(calls).toBe(4);
  });
});

describe("openSqlite", () => {
  it("öffnet mit WAL, Fremdschlüsseln und busy_timeout", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bandmate-open-"));
    const sqlite = openSqlite(path.join(dir, "band.db"));
    expect(sqlite.pragma("journal_mode", { simple: true })).toBe("wal");
    expect(sqlite.pragma("foreign_keys", { simple: true })).toBe(1);
    expect(sqlite.pragma("busy_timeout", { simple: true })).toBe(5000);
    sqlite.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
