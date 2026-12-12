import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
export const uploadsDir = path.join(dataDir, "uploads");

type DB = BetterSQLite3Database<typeof schema>;

/**
 * Einmaliger Datenmigrations-Backfill für die Mandantenfähigkeit (Welle 4).
 *
 * Läuft direkt nach `migrate()` und NUR, wenn noch keine Band existiert — dann
 * gehört der Altbestand einer einzigen (impliziten) Band. Er bekommt eine
 * „Band 1", alle vorhandenen Inhalte werden ihr zugeordnet, und aus jedem
 * bestehenden User wird eine Bandmitgliedschaft (bisherige Rolle + Instrument).
 *
 * Muss hier im Bootstrap liegen, nicht als separater Schritt: Laut AGENTS.md
 * migriert eine Schema-Änderung bei laufendem Dev-Server sofort — ohne diesen
 * Backfill hätten die Altbestände dann `band_id IS NULL` und wären unsichtbar.
 * Idempotent durch den Null-Bands-Guard; Zeitstempel als Unix-Sekunden.
 */
export function ensureTenancyBackfill(sqlite: Database.Database): void {
  const token = crypto.randomBytes(16).toString("hex");
  const name = process.env.DEFAULT_BAND_NAME ?? "Meine Band";

  // Prüfung UND Inserts in einer IMMEDIATE-Transaktion: So kann kein zweiter
  // Prozess zwischen „keine Band?" und „Band anlegen" denselben Backfill starten
  // und eine doppelte Band erzeugen — der zweite blockt (busy_timeout) und sieht
  // dann bandCount > 0.
  const run = sqlite.transaction(() => {
    const bandCount = (
      sqlite.prepare("SELECT count(*) AS c FROM bands").get() as { c: number }
    ).c;
    if (bandCount > 0) return;

    // Super-Admins zählen nicht: Sie sind nie Bandmitglied. Sonst machte ein
    // Neustart zwischen `npm run superadmin` und der ersten Band (Docker-
    // Schnellstart) den Super-Admin zum Band-Admin einer „Meine Band".
    const userCount = (
      sqlite
        .prepare("SELECT count(*) AS c FROM users WHERE is_super_admin = 0")
        .get() as { c: number }
    ).c;
    // Frische Installation ohne normale User: nichts zu migrieren, die erste
    // Band legt der Super-Admin an.
    if (userCount === 0) return;

    const { lastInsertRowid } = sqlite
      .prepare(
        "INSERT INTO bands (name, active, calendar_token, created_at) VALUES (?, 1, ?, unixepoch())"
      )
      .run(name, token);
    const bandId = Number(lastInsertRowid);

    for (const table of ["songs", "setlists", "events", "equipment"]) {
      sqlite
        .prepare(`UPDATE ${table} SET band_id = ? WHERE band_id IS NULL`)
        .run(bandId);
    }

    // Rolle admin → band_admin, sonst member. Instrument und Aktiv-Status aus
    // dem bisherigen globalen User übernehmen. Super-Admins bleiben draußen.
    sqlite
      .prepare(
        `INSERT INTO band_members (band_id, user_id, role, instrument, active, created_at)
         SELECT ?, id,
                CASE WHEN role = 'admin' THEN 'band_admin' ELSE 'member' END,
                instrument, active, unixepoch()
         FROM users WHERE is_super_admin = 0`
      )
      .run(bandId);
  });
  run.immediate();
}

/**
 * Führt `fn` aus und wiederholt bei SQLITE_BUSY (inkl. Unterarten wie
 * SQLITE_BUSY_RECOVERY) bis zu `attempts`-mal mit kurzer, synchroner Pause.
 * Andere Fehler fliegen sofort weiter.
 */
export function withBusyRetry<T>(fn: () => T, attempts = 20, delayMs = 50): T {
  for (let i = 1; ; i++) {
    try {
      return fn();
    } catch (err) {
      const code = (err as { code?: unknown }).code;
      const busy = typeof code === "string" && code.startsWith("SQLITE_BUSY");
      if (!busy || i >= attempts) throw err;
      // better-sqlite3 ist synchron — also auch synchron warten.
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
    }
  }
}

export function openSqlite(file: string): Database.Database {
  const sqlite = new Database(file);
  // Auf einer FRISCHEN DB kollidieren parallele Prozesse (die Worker von
  // `next build`, z.B. im Docker-Build) beim Umschalten auf WAL: SQLite meldet
  // dann sofort SQLITE_BUSY, ohne den Busy-Handler abzuwarten (Deadlock-
  // Vermeidung) — busy_timeout hilft hier nicht. Daher der Retry.
  withBusyRetry(() => sqlite.pragma("journal_mode = WAL"));
  sqlite.pragma("foreign_keys = ON");
  // Warten statt sofort scheitern, wenn ein anderer Prozess gerade schreibt.
  sqlite.pragma("busy_timeout = 5000");
  return sqlite;
}

function createDb(): DB {
  fs.mkdirSync(uploadsDir, { recursive: true });
  const sqlite = openSqlite(path.join(dataDir, "band.db"));
  const db = drizzle(sqlite, { schema });

  // WICHTIG: Migration + Backfill NICHT während `next build` laufen lassen.
  // Next.js sammelt die Page-Data mit MEHREREN Worker-Prozessen parallel, die
  // alle dieses Modul laden. Liefen sie alle migrate(), käme es beim CREATE
  // TABLE zur Kollision („table already exists") und der Build bräche ab. Zur
  // Build-Zeit wird nichts abgefragt — die offene Verbindung genügt. Migriert
  // wird zur Laufzeit (ein einziger PM2-Fork) bzw. im Dev-Server, also
  // prozess-seriell und damit gefahrlos.
  if (process.env.NEXT_PHASE !== "phase-production-build") {
    migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    ensureTenancyBackfill(sqlite);
  }
  return db;
}

// Singleton, überlebt Hot-Reload im Dev-Modus
const globalForDb = globalThis as unknown as { __bandDb?: DB };
export const db = globalForDb.__bandDb ?? (globalForDb.__bandDb = createDb());

export * as tables from "./schema";
