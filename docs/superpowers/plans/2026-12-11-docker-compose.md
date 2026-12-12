# Docker-Compose Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** BandMate per `docker compose up -d` self-hostbar machen (App + Cron + optional Caddy/HTTPS), ohne das PM2-Setup zu verändern.

**Architecture:** Ein Multi-Stage-Image (`node:22-bookworm-slim`) mit komplettem `node_modules`; Compose startet daraus `app` (`next start`) und `cron` (Minutenschleife um `scripts/cron.sh`), `caddy` als Profil `https`. Ein neuer öffentlicher `/api/health`-Endpoint dient als Healthcheck und als „DB ist migriert"-Signal, auf das `cron` wartet.

**Tech Stack:** Docker / Compose v2 (≥ 2.24 wegen `env_file.required`), Node 22, Next.js 16, better-sqlite3, Caddy 2, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-11-docker-compose-design.md`

## Global Constraints

- PM2-Pfad unverändert: `next.config.ts`, `ecosystem.config.js`, `deploy.sh`, `package.json`-Scripts/Deps, Zeitplan in `scripts/cron.sh` **nicht** anfassen.
- Genau **ein** `app`-Container (SQLite, prozess-internes Singleton) — kein `deploy.replicas`, kein Scaling.
- Image-Env-Defaults: `DATA_DIR=/data`, `BACKUP_DIR=/backups`, `LOG_DIR=/data/logs`, `TZ=Europe/Vienna`, `NODE_ENV=production`, `NODE_BIN_DIR=` (leer).
- Container läuft als User `node`; App lauscht im Container auf `0.0.0.0:3000`, Host-Mapping `127.0.0.1:${BANDMATE_PORT:-3000}:3000`.
- `SESSION_SECRET` Pflicht via `${SESSION_SECRET:?…}`; `.env` nie im Build-Kontext.
- `/api/health` gibt nur `{ "ok": true }` (200) bzw. `{ "ok": false }` (503) zurück, `Cache-Control: no-store`, keine Version/Interna.
- Docker-Tests: eigenes Compose-Projekt (`-p bandmate-test`), eigene Volumes; `./data` des Repos wird **nie** gemountet; nach dem Test `down -v` nur für `bandmate-test`.
- Commits deutsch, ohne Claude-Attribution, ein Feature-Block pro Commit.

## Review Focus

1. **Volume-Rechte:** Frische Named Volumes gehören root → App als `node` kann nicht schreiben. Erwartung: `/data` und `/backups` existieren im Image mit Owner `node`, damit Docker die Rechte beim ersten Mount übernimmt. → Task 2, Schritt „Schreibtest".
2. **Fehlendes `SESSION_SECRET` / fehlende `.env`:** Erwartung: `docker compose up` bricht sofort mit verständlicher deutscher Meldung ab, nicht erst beim ersten Login. → Task 3, Schritt „Ohne Secret".
3. **Gleichzeitige Erst-Migration von app und cron:** Erwartung: `cron` startet erst, wenn `app` healthy ist. → Task 3, Schritt „Start-Reihenfolge".
4. **Daten nach Neubau/Neustart:** Erwartung: `down` + `up -d --build` behält DB und Uploads. → Task 3, Schritt „Persistenz".
5. **Lange Cron-Aufgabe (Backup) blockiert Takt:** Erwartung: die Schleife startet `cron.sh` jede Minute im Hintergrund (wie crontab), die Sperre in `cron.sh` verhindert Doppelläufe. → Task 2, Implementierung `docker-cron.sh` + Task 3, Schritt „Cron".

---

### Task 1: Health-Endpoint

**Files:**
- Create: `app/api/health/route.ts`
- Test: `tests/health.test.ts`

**Interfaces:**
- Produces: `GET /api/health` → 200 `{ ok: true }` / 503 `{ ok: false }`, Header `Cache-Control: no-store`. Export `GET(): Promise<Response>`, `export const dynamic = "force-dynamic"`.

- [ ] **Step 1: Failing test schreiben** (`tests/health.test.ts`)

```ts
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
    vi.spyOn(db, "get").mockImplementation(() => { throw new Error("kaputt"); });
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false });
  });
});
```

- [ ] **Step 2:** `npx vitest run tests/health.test.ts` → FAIL (Modul fehlt).
- [ ] **Step 3: `app/api/health/route.ts` implementieren** — `db.get(sql\`select 1\`)` in try/catch; Fehler mit `console.error` loggen (Details nur ins Log, nicht in die Antwort). Kommentar: wozu (Docker-Healthcheck, Monitoring), warum ohne Login und warum ohne Version (Audit 12/2026, vgl. `app/api/version/route.ts`), und dass der erste Aufruf `lib/db` lädt und damit migriert.
- [ ] **Step 4:** `npx vitest run tests/health.test.ts` → PASS; danach `npm test` und `npx tsc --noEmit` grün.
- [ ] **Step 5: Commit** — `git add app/api/health tests/health.test.ts && git commit -m "Health-Endpoint /api/health (ohne Login, nur ok/503)"`

### Task 2: Image (Dockerfile, .dockerignore, Cron-Schleife)

**Files:**
- Create: `Dockerfile`, `.dockerignore`, `scripts/docker-cron.sh` (ausführbar)

**Interfaces:**
- Consumes: `/api/health` (Task 1) für den `HEALTHCHECK`.
- Produces: Image mit `WORKDIR /app`, Default-`CMD` = App-Start (`node node_modules/next/dist/bin/next start -p 3000 -H 0.0.0.0`), alternativ `scripts/docker-cron.sh` als Befehl; Env-Defaults laut Global Constraints.

- [ ] **Step 1: `.dockerignore`** — mindestens `.git`, `node_modules`, `.next`, `data`, `.env*` (aber `!.env.example`), `logs`, `coverage`, `*.log`, `bandmate-backups`, `.claude`, `.idea`, `.DS_Store`.
- [ ] **Step 2: `Dockerfile`** — Stage `build`: `node:22-bookworm-slim`, `apt-get install python3 make g++`, `COPY package*.json` → `npm ci`, `COPY . .`, `DATA_DIR=/tmp/build-data npm run build`, danach `rm -rf .next/cache`. Stage `runtime`: `node:22-bookworm-slim`, Env-Defaults, `mkdir -p /data /backups && chown node:node /data /backups`, `COPY --from=build --chown=node:node /app /app`, `USER node`, `EXPOSE 3000`, `HEALTHCHECK` per `node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"` (interval 30s, start-period 60s), `CMD` wie oben. Kommentare: warum komplettes `node_modules` (tsx für Cron, kein standalone wegen PM2), warum kein `.git` (Build-ID-Fallback).
- [ ] **Step 3: `scripts/docker-cron.sh`** — `#!/usr/bin/env bash`, Endlosschleife: bis zur nächsten vollen Minute schlafen (`sleep $((60 - 10#$(date +%S)))`), dann `./scripts/cron.sh &` im Hintergrund (Begründung im Kommentar: entspricht crontab-Semantik, lange Aufgaben blockieren den Takt nicht, Sperre in `cron.sh` verhindert Doppelläufe); `trap` auf TERM/INT für sauberes `docker stop`. Kopfkommentar: nur für Docker, PM2-Server nutzt crontab.
- [ ] **Step 4: Build** — `docker build -t bandmate:test .` → erfolgreich.
- [ ] **Step 5: Schreibtest + Health** (Review Focus 1) —
  `docker volume create bm-test-data && docker run -d --name bm-test -e SESSION_SECRET=$(openssl rand -base64 32) -v bm-test-data:/data -p 127.0.0.1:3124:3000 bandmate:test`; nach ≤ 60 s: `curl -s localhost:3124/api/health` → `{"ok":true}`, `docker inspect -f '{{.State.Health.Status}}' bm-test` → `healthy`, `docker exec bm-test ls -l /data` → `band.db` und `uploads/` gehören `node`. Aufräumen: `docker rm -f bm-test && docker volume rm bm-test-data`.
- [ ] **Step 6: Commit** — `git add Dockerfile .dockerignore scripts/docker-cron.sh && git commit -m "Docker-Image: Multi-Stage-Build, Healthcheck, Cron-Schleife"`

### Task 3: Compose, Caddy, Env-Vorlage

**Files:**
- Create: `docker-compose.yml`, `Caddyfile`
- Modify: `.env.example` (Docker-Abschnitt anhängen)

**Interfaces:**
- Consumes: Image aus Task 2 (`build: .`), Healthcheck aus Task 1/2.
- Produces: Services `app`, `cron`, `caddy` (Profil `https`); Volumes `bandmate-data`, `bandmate-backups`, `caddy-data`, `caddy-config`; Variablen `BANDMATE_PORT`, `BANDMATE_DOMAIN`.

- [ ] **Step 1: `docker-compose.yml`** — gemeinsamer Anker (`x-bandmate`) für `build: .`, `image: bandmate:local`, `env_file: [{ path: .env, required: false }]`, `environment: SESSION_SECRET: ${SESSION_SECRET:?SESSION_SECRET fehlt – in .env setzen (openssl rand -base64 32)}`, Volumes `bandmate-data:/data` + `bandmate-backups:/backups`, `restart: unless-stopped`. `app`: Port `127.0.0.1:${BANDMATE_PORT:-3000}:3000`. `cron`: `command: ["./scripts/docker-cron.sh"]`, `healthcheck: disable: true`, `depends_on: { app: { condition: service_healthy } }`. `caddy`: `image: caddy:2`, `profiles: [https]`, Ports `80:80`, `443:443`, `443:443/udp`, `environment: BANDMATE_DOMAIN: ${BANDMATE_DOMAIN:?BANDMATE_DOMAIN fehlt …}`, `./Caddyfile:/etc/caddy/Caddyfile:ro`, Volumes `caddy-data:/data`, `caddy-config:/config`, `depends_on: app healthy`. Kopfkommentar: nie `app` skalieren; `down -v` löscht alle Daten.
- [ ] **Step 2: `Caddyfile`** — `{$BANDMATE_DOMAIN} { reverse_proxy app:3000 { header_up X-Real-IP {remote_host} } }` mit Kommentar (Rate-Limit liest `X-Real-IP`, siehe `lib/rate-limit.ts`; Caddy hat kein Body-Limit → 60-MB-Uploads ok).
- [ ] **Step 3: `.env.example`** — Abschnitt „Nur Docker" mit auskommentierten `BANDMATE_PORT=3000`, `BANDMATE_DOMAIN=band.example.com`; Hinweis, dass `DATA_DIR`/`BACKUP_DIR` im Container fest sind und nicht gesetzt werden sollen.
- [ ] **Step 4: Ohne Secret** (Review Focus 2) — in einem Temp-Verzeichnis ohne `.env`: `docker compose -p bandmate-test config` → bricht mit „SESSION_SECRET fehlt" ab. (Im Repo-Verzeichnis prüfen mit `env -u SESSION_SECRET docker compose -p bandmate-test --env-file /dev/null config`.)
- [ ] **Step 5: Start-Reihenfolge** (Review Focus 3) — Test-Env-Datei in den Scratchpad (`SESSION_SECRET`, `TZ`), dann `docker compose -p bandmate-test --env-file <scratch>/test.env up -d --build`; `docker compose -p bandmate-test ps` → `app` healthy, `cron` startet erst danach (Zeitstempel in `docker compose -p bandmate-test events`/`ps` bzw. Logs).
- [ ] **Step 6: Erst-Einrichtung + Login** — `docker compose -p bandmate-test exec app npm run seed` → Passwort wird ausgegeben; Browser `http://127.0.0.1:3000/login` → Login, Song anlegen, PDF hochladen, anzeigen.
- [ ] **Step 7: Cron** (Review Focus 5) — `docker compose -p bandmate-test exec cron ./scripts/cron.sh --run backup` → Exit 0, `exec cron ls /backups/latest` zeigt `band.db`, `uploads.tar.gz`, `MANIFEST.txt`; `exec cron ./scripts/cron.sh --list` zeigt `TZ=Europe/Vienna`.
- [ ] **Step 8: Persistenz** (Review Focus 4) — `docker compose -p bandmate-test down && docker compose -p bandmate-test --env-file … up -d --build` → Login klappt, Song + Datei noch da.
- [ ] **Step 9: Caddy-Profil** — mit `BANDMATE_DOMAIN=localhost` `--profile https up -d` → `curl -sk https://localhost/api/health` → `{"ok":true}`. (Falls 80/443 lokal belegt: im Bericht festhalten, nicht die Compose-Datei verbiegen.)
- [ ] **Step 10: Aufräumen** — `docker compose -p bandmate-test --profile https down -v` (nur Test-Projekt!).
- [ ] **Step 11: Commit** — `git add docker-compose.yml Caddyfile .env.example && git commit -m "Docker-Compose: app, cron und optionales Caddy-Profil (HTTPS)"`

### Task 4: Doku

**Files:**
- Modify: `README.md` (neuer Abschnitt „Docker" vor „Produktiv-Deployment"), `FEATURES.md` (Welle 5 „Docker-Compose" abhaken + Health-Check-Punkt unter „Später" teilweise erledigt vermerken), `AGENTS.md` (Stolperfallen), `CHANGELOG.md` (`[Unreleased]` → `### Neu`)

- [ ] **Step 1: README „Docker"** — Schnellstart (clone, `cp .env.example .env`, Secret setzen, `docker compose up -d`, `docker compose exec app npm run seed`), HTTPS (`BANDMATE_DOMAIN`, `--profile https`, DNS + Ports 80/443), eigener Reverse-Proxy (muss `X-Real-IP` setzen, Body ≥ 60 MB), Update (`git pull && docker compose up -d --build`), Logs (`docker compose logs -f app cron`, `/data/logs`), Backup/Restore im Container (Backups im Volume `bandmate-backups`; Restore-Hinweis mit `docker compose run --rm`/`cp`), VAPID (`docker compose run --rm app npm run push:keys`), Warnung `down -v`. Satz: PM2-Weg unten bleibt gültig.
- [ ] **Step 2: FEATURES.md / CHANGELOG.md / AGENTS.md** — FEATURES: Eintrag mit „*erledigt <Datum>*" + Verweis auf Spec; CHANGELOG `[Unreleased]`: Docker-Compose + `/api/health`; AGENTS.md Stolperfallen: ein `app`-Container, `cron` wartet auf healthy `app` (Migrations-Serialisierung), `/api/health` bleibt ohne Interna, Docker ändert nichts am PM2-Pfad.
- [ ] **Step 3: Gesamtverifikation** — `npm test`, `npx tsc --noEmit`, `npm run build` grün (PM2-Pfad).
- [ ] **Step 4: Commit** — `git add README.md FEATURES.md AGENTS.md CHANGELOG.md && git commit -m "docs: Docker-Compose-Installation"`
