// Lebenszeichen für Docker-Healthcheck und externes Monitoring.
//
// Bewusst OHNE Login und OHNE Version/Commit (Audit 12/2026: Versionsangaben
// verraten Außenstehenden, welche ggf. verwundbare Version läuft — dafür gibt
// es das angemeldete /api/version). Antwort ist nur { ok: true } bzw. 503.
//
// Der erste Aufruf lädt lib/db und löst damit die Migration aus. Deshalb ist
// „healthy" zugleich das Signal „DB ist migriert": docker-compose.yml startet
// den cron-Container erst danach, damit nie zwei Prozesse gleichzeitig migrieren.
export const dynamic = "force-dynamic";

import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    db.get(sql`select 1`);
    return Response.json({ ok: true }, { headers });
  } catch (err) {
    // Details nur ins Log, nicht in die öffentliche Antwort.
    console.error("[health] DB-Abfrage fehlgeschlagen:", err);
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
