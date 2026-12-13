<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Projekt „BandMate" (früher „Bandraum") — Hinweise für künftige Sessions

Internes Band-Dashboard (deutsche UI) für Ingos Band: Songvorschläge, Noten/Audio,
Voting, Setlisten, Termine. Feature-Stand & Roadmap: `FEATURES.md`. Setup/Deploy: `README.md`.

## Stack & Struktur

- Next.js App Router + TypeScript, Tailwind v4 (Theme in `app/globals.css` via `@theme`)
- SQLite via better-sqlite3 + Drizzle. Schema: `lib/db/schema.ts`, Client-Singleton mit
  Auto-Migration beim Start: `lib/db/index.ts`. Migrationen: `npm run db:generate` → `drizzle/`
- **Mandantenfähig (Welle 4):** mehrere Bands in einer DB. `bands`, `band_members`
  (Rolle + Instrument pro Band), `invites`; band-bezogene Root-Tabellen (`songs`, `setlists`,
  `events`, `equipment`) tragen `band_id`. Auth: `requireBandContext()` liefert
  `{ user, bandId, bandName, calendarToken, role, instrument }`; dazu `requireBandAdmin()`
  und `requireSuperAdmin()` in `lib/auth.ts` (`requireUser()` nur noch für band-lose Seiten
  wie Login/Einladung). **Jede** Query/Action MUSS nach `bandId` scopen (Reads filtern,
  Writes setzen bzw. verifizieren die Bandzugehörigkeit über die Eltern-Tabelle) — Netz:
  `tests/tenancy-scoping.test.ts`; Seiten unter `app/(app)` nie mit `requireUser()`, DB-Abfragen dort
  immer mit `bandId` (`tests/page-scoping.test.ts`). Client-Komponenten nie den ganzen `User`
  übergeben, nur benötigte Felder (`tests/client-user-props.test.ts`). „Bandmitglied" = `band_members`, nicht `users.active`
  (Helper `fetchBandMembers`). Super-Admin: eigenes Konto (`users.isSuperAdmin`, nie
  Bandmitglied), eigene Route-Group `app/(superadmin)/verwaltung`, Anlage `npm run superadmin`.
  `users.role`/`users.instrument` sind deprecated (nur noch Backfill-Quelle).
- Auth: iron-session (`lib/session.ts`), Guards in `lib/auth.ts` (siehe Mandantenfähigkeit)
- Server Actions in `lib/actions/*.ts` („use server"), Formular-Actions mit Signatur
  `(prev: FormState, formData) => FormState` für `useActionState`; einfache Button-Actions direkt
- Seiten: `app/(app)/…` (Route-Group mit Auth-Layout + Nav), Login separat unter `app/login`
- Datei-Uploads: `lib/files.ts` → `data/uploads/<songId>/`, Auslieferung (auth + Range-Support):
  `app/api/files/[id]/route.ts`
- E-Mail: `notifyBand()` in `lib/mail.ts` — no-op mit Log, wenn `SMTP_HOST` fehlt
- Akkord-/Transponier-Logik (pure, client-tauglich): `lib/chords.ts`
- Wiederkehrende Termine = materialisierte Einzel-Events mit gemeinsamer `seriesId` (kein RRULE)

## Konventionen

- UI-Sprache Deutsch; URLs deutsch (`/mitglieder`, `/setlisten`, `/termine`, `/profil`)
- Styling über Komponenten-Klassen aus `globals.css`: `.card .btn .btn-primary .btn-sm .input
  .label .badge .headline`; Ziffern/Akkorde mit `.mono-display`
- Status-/Farb-Metadaten zentral in `lib/constants.ts` (`SONG_STATUS`, `EVENT_KIND`,
  `PRACTICE_STATUS`, `ATTENDANCE_STATUS`)
- Nach Mutationen großzügig `revalidatePath("/", "layout")`
- Commits: deutsch, ein Feature-Block pro Commit
- **Antwort-Stil:** knapp und auf den Punkt. Lieber kürzer mit dem Wesentlichen als lange,
  ausschweifende oder nichtssagende Texte.

- **i18n (DE/EN):** Keine hartkodierten UI-Texte. Server: `getT()` (`lib/i18n/server.ts`),
  Client: `useT()`, außerhalb von Requests (Cron, Skripte): `createT(locale)`. Wörterbuch:
  `lib/i18n/de/*` ist die Quelle, `en/*` muss vollständig bleiben (`tsc` + Tests melden Lücken).
  Mehrzahl über `{ one, other }`. Benachrichtigungen immer `content: (t) => …` an
  `notifyBand()` — gerendert wird je Empfänger in dessen Sprache. Auszeichnung im Satz mit
  `rich(t("key"), { b: … }, params)` (Rohtext + Params, nie vorher ersetzen). Nutzersichtbar
  geworfene Fehler als `LocalizedError`. **R8:** Client-erreichbare Module dürfen
  `lib/i18n/dictionaries` nicht importieren (sonst landen alle Sprachen im Bundle; Wächter-Test
  `tests/i18n-client-bundle.test.ts`). Prüfen: `npm run i18n:check` (0 Treffer). Spec:
  `docs/superpowers/specs/2026-12-13-i18n-design.md`. Das Root-Layout serialisiert das aktive
  Wörterbuch in jeden Full-Page-Load (~46 KB roh / ~15 KB gzip): Wörterbücher schlank halten,
  vor großen Fließtexten ein Aufteilen in Client-/Server-Teile prüfen.

## Stolperfallen (bereits erlebt)

- **Drizzle + `sql`-Subqueries**: `${table.column}` wird dort unqualifiziert gerendert →
  Spaltennamen in Subqueries als Roh-SQL qualifizieren (z.B. `songs.id`), sonst
  ambiguous/falsche Bezüge. Siehe `lib/queries.ts`.
- `background-attachment: fixed` + `backdrop-blur` verursachte Render-Artefakte → vermeiden.
- Textareas liefern CRLF (`\r\n`) — `lib/chords.ts` toleriert das; bei neuer Textverarbeitung dran denken.
- Upload-Limit: `next.config.ts` `serverActions.bodySizeLimit: "60mb"`; better-sqlite3 steht in
  `serverExternalPackages`.
- Dev-Server läuft über `.claude/launch.json` (`bandmate-dev`, Port 3000).
- **Web Push** (`lib/push.ts`, `lib/notify.ts`, `public/sw.js`): Der Service Worker hat
  bewusst **keinen `fetch`-Handler** — nie Caching nachrüsten, sonst drohen hängende
  Versionen (der Update-Banner verließe sich darauf). Push-Endpoints werden gegen eine
  Allowlist der Push-Dienste geprüft (`parseSubscription`, Schutz vor SSRF) — neue Dienste
  dort ergänzen. `web-push` ist auf 3.6.7 gepinnt (4.x ist ESM-only). VAPID wird zur
  Aufrufzeit gelesen; ohne Schlüssel ist Push aus. Neue Sofort-Benachrichtigungen immer über
  `notifyBand()` aus `lib/notify.ts`, nicht direkt über Mail — sonst fehlt der Push-Kanal.
- **Schema-Änderung bei laufendem Dev-Server migriert `data/` sofort.** Next.js lädt
  `lib/db/index.ts` beim Ändern von `lib/db/schema.ts` neu, und dabei läuft `migrate()`
  erneut — die frisch erzeugte Migration wird also ohne Zutun auf die echte DB angewandt.
  Vor Schema-Arbeit deshalb entweder den Dev-Server stoppen oder
  `./scripts/backup.sh` laufen lassen.
- **Migration NICHT während `next build` laufen lassen.** `next build` sammelt die Page-Data
  mit mehreren parallelen Worker-Prozessen, die alle `lib/db` laden. Liefen sie alle
  `migrate()`, kollidieren sie auf einer noch unmigrierten DB beim `CREATE TABLE`
  (`table … already exists`) und der Build bricht ab (v2.0.0-Deploy ist genau daran
  gescheitert). Deshalb überspringt `createDb()` migrate()+Backfill, wenn
  `NEXT_PHASE === "phase-production-build"` — zur Build-Zeit wird nichts abgefragt. Migriert
  wird nur zur Laufzeit (ein einziger PM2-Fork) bzw. im Dev-Server, also prozess-seriell.
  Beim Hinzufügen von Bootstrap-Logik (weitere Backfills o.ä.) diesen Guard beibehalten und
  Nebenläufigkeit bedenken (IMMEDIATE-Transaktion + `busy_timeout`, siehe
  `ensureTenancyBackfill`).

- **Docker** (`Dockerfile`, `docker-compose.yml`, `Caddyfile`, `scripts/docker-cron.sh`) ist nur
  für fremde Self-Hoster; der eigene Server bleibt bei PM2 — Docker-Arbeit darf
  `next.config.ts`, `ecosystem.config.js`, `deploy.sh` und den Zeitplan in `cron.sh` nicht
  verändern. Genau **ein** `app`-Container (SQLite). `cron` startet erst nach gesunder `app`,
  weil der erste `/api/health`-Aufruf `lib/db` lädt und migriert — so migriert nie ein zweiter
  Prozess parallel. `/api/health` ist öffentlich und darf nie Version/Interna ausgeben.
  `DATA_DIR`/`BACKUP_DIR` sind in der Compose-Datei fest verdrahtet (Vorrang vor `env_file`).
  Compose interpoliert `${…:?}` auch für inaktive Profile → Pflichtwerte nur fürs
  `https`-Profil im Caddy-Entrypoint prüfen. Testen immer in einer sauberen Repo-Kopie mit
  eigenem Projektnamen (`-p bandmate-test`), nie mit `./data`.
- **Frische DB + parallele Prozesse:** Das Umschalten auf WAL wirft dann sporadisch
  `SQLITE_BUSY`, ohne den Busy-Handler abzuwarten (z.B. die Worker von `next build` im
  Docker-Build). Deshalb `withBusyRetry()` in `openSqlite()` (`lib/db/index.ts`) — nicht
  „vereinfachen".
- **Content-Security-Policy** (`proxy.ts` + `buildCsp()` in `lib/security.ts`): Skripte nur
  mit Nonce. Neue externe Einbettungen (iframes) in `EMBED_ORIGINS` eintragen, sonst blockt
  der Browser sie; Inline-`<script>` nie ohne Nonce. Das Root-Layout ruft `connection()` auf,
  damit **jede** Seite dynamisch rendert — eine statisch vorgerenderte Seite hätte keinen Nonce
  und wäre ohne JS. Übrige Security-Header in `next.config.ts`. Enum-Argumente von Server
  Actions immer mit `oneOf()` prüfen (TS-Typen gelten nicht für POSTs). Audit:
  `docs/audit-2026-12.md`.

## Verifikation

Vitest (`npm test`, Test-DB im Temp-Verzeichnis, `tests/setup.ts`) plus Browser-Durchlauf
(Login → Feature-Flow), `npx tsc --noEmit` und `npm run build`. Node-Version: `.nvmrc` (22.x) —
scheitert `better-sqlite3` mit `NODE_MODULE_VERSION`, hat eine fremde Node-Laufzeit installiert
→ `npm rebuild better-sqlite3`. Testdaten in `data/` (nicht im Git); echte Nutzung
hat begonnen — **Daten in `data/` nie löschen/überschreiben.**
