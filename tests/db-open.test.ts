import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { ensureTenancyBackfill, openSqlite, withBusyRetry } from "@/lib/db";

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

describe("ensureTenancyBackfill", () => {
  function freshDb() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bandmate-backfill-"));
    const sqlite = openSqlite(path.join(dir, "band.db"));
    migrate(drizzle(sqlite), { migrationsFolder: path.join(process.cwd(), "drizzle") });
    return { sqlite, dir };
  }
  function addUser(sqlite: ReturnType<typeof openSqlite>, email: string, superAdmin: boolean) {
    sqlite
      .prepare(
        "INSERT INTO users (name, email, password_hash, role, is_super_admin, created_at) VALUES (?, ?, 'x', 'admin', ?, unixepoch())"
      )
      .run(email, email, superAdmin ? 1 : 0);
  }
  const count = (sqlite: ReturnType<typeof openSqlite>, table: string) =>
    (sqlite.prepare(`SELECT count(*) AS c FROM ${table}`).get() as { c: number }).c;

  // Docker-Schnellstart: superadmin anlegen, dann (vor der ersten Band) neu
  // starten — der Super-Admin darf dabei nicht zur „Meine Band" werden.
  it("legt für einen frischen Super-Admin keine Band an und macht ihn nicht zum Mitglied", () => {
    const { sqlite, dir } = freshDb();
    addUser(sqlite, "super@example.com", true);
    ensureTenancyBackfill(sqlite);
    expect(count(sqlite, "bands")).toBe(0);
    expect(count(sqlite, "band_members")).toBe(0);
    sqlite.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("nimmt bei Altbeständen nur normale User in die Band auf", () => {
    const { sqlite, dir } = freshDb();
    addUser(sqlite, "admin@example.com", false);
    addUser(sqlite, "super@example.com", true);
    ensureTenancyBackfill(sqlite);
    expect(count(sqlite, "bands")).toBe(1);
    const members = sqlite
      .prepare("SELECT u.email FROM band_members m JOIN users u ON u.id = m.user_id")
      .all() as { email: string }[];
    expect(members.map((m) => m.email)).toEqual(["admin@example.com"]);
    sqlite.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
