# Docker-Compose — Design

Stand: 11.12.2026 · Roadmap: FEATURES.md → Welle 5 „Docker-Compose"

## Warum

BandMate soll für fremde Bands self-hostbar werden („in 5 Minuten läuft's"). Heute braucht
eine Installation VPS + Node-Versions-Jonglage + PM2 + nginx + crontab (README
„Produktiv-Deployment"). Docker-Compose ist laut Markt-Analyse der größte Adoptions-Blocker
und Voraussetzung für die Contribution-Reife.

## Ziele

- `git clone` → `.env` ausfüllen → `docker compose up -d` → `docker compose exec app npm run seed`
  → App läuft, Daten persistent.
- Optional HTTPS mit automatischem Zertifikat über ein Caddy-Profil.
- Die wiederkehrenden Aufgaben (Backup, Papierkorb, Erinnerungen, Digest) laufen ohne Zutun.
- Update: `git pull && docker compose up -d --build`, Daten bleiben erhalten.

## Nicht-Ziele

- Den eigenen Produktivserver umstellen — **der bleibt bei PM2**.
- Fertiges Image in einer Registry (GHCR) veröffentlichen — später, wenn Nachfrage da ist.
- Next.js-`standalone`-Output (verträgt sich nicht mit `next start`, also mit PM2).
- Andere Datenbank (SQLite bleibt).

## Anti-Ziele (wäre trotz „läuft" ein Fehlschlag)

- Jede Verhaltensänderung für das PM2-Setup (`next.config.ts`, `ecosystem.config.js`,
  `deploy.sh`, `cron.sh`-Zeitplan bleiben unverändert).
- Datenverlust bei Update/Neubau des Containers.
- Secrets im Image (`.env` gehört nicht in den Build-Kontext).
- Zwei Prozesse, die gleichzeitig auf eine unmigrierte DB losgehen.

## Ansätze (entschieden: A)

- **A — ein Image, getrennte Services `app` und `cron`, optional `caddy`** *(gewählt)*:
  je Container ein Prozess, getrennte Logs/Neustarts, `cron.sh` bleibt einzige Quelle für den
  Zeitplan. Caddy als Compose-Profil `https`.
- B — App und Cron-Schleife in einem Container: kürzere Compose-Datei, aber zwei Prozesse
  pro Container, ein toter Cron fällt nicht auf.
- C — Cron als Timer im Next-Prozess: verworfen, ändert App-Code, den auch PM2 ausführt,
  und dupliziert den Cron-Weg.

## Entwurf

### Image (`Dockerfile`, Multi-Stage)

- Basis `node:22-bookworm-slim` (passt zu `.nvmrc`, glibc → `better-sqlite3` baut bzw. lädt
  Prebuilds problemlos). Build-Stage mit `python3 make g++` für den nativen Build.
- Build: `npm ci` (inkl. devDependencies) → `npm run build`.
- Runtime-Stage übernimmt **das komplette `node_modules`** (inkl. `tsx`, das die Cron-Skripte
  brauchen) plus `.next`, `public`, `drizzle`, `scripts`, `lib`, `package.json` usw. Größeres
  Image, dafür kein Eingriff in `next.config.ts`/`package.json`. *(meine Entscheidung)*
- Läuft als User `node`, `WORKDIR /app`. Defaults: `DATA_DIR=/data`,
  `BACKUP_DIR=/backups`, `LOG_DIR=/data/logs`, `TZ=Europe/Vienna`, `NODE_ENV=production`,
  `NODE_BIN_DIR=""` (cron.sh soll keinen Host-Pfad voranstellen).
- `.dockerignore`: `.git`, `node_modules`, `.next`, `data`, `.env*`, `logs`, Backups, Tests-Artefakte.
  Ohne `.git` greift in `next.config.ts` der vorhandene Zeitstempel-Fallback der Build-ID —
  reicht für den Update-Banner.

### Services (`docker-compose.yml`)

- **app**: `next start -p 3000 -H 0.0.0.0`; Port standardmäßig nur auf
  `127.0.0.1:${BANDMATE_PORT:-3000}` des Hosts gemappt (gleiche Absicht wie `-H 127.0.0.1` bei
  PM2: nicht unverschlüsselt nach außen). Volumes `bandmate-data:/data`,
  `bandmate-backups:/backups`. `env_file: .env`; `SESSION_SECRET` per `${…:?}` Pflicht mit
  klarer Fehlermeldung. `restart: unless-stopped`. Healthcheck gegen `/api/health`.
- **cron**: dasselbe Image, Befehl `scripts/docker-cron.sh` — Endlosschleife, die zu Beginn
  jeder Minute `scripts/cron.sh` aufruft (Fehler landen über stderr in `docker compose logs cron`,
  Details in `/data/logs`). Gleiche Volumes und Env. `depends_on: app: condition:
  service_healthy` → **die App migriert zuerst**, der Cron-Prozess startet erst auf einer
  fertigen DB.
- **caddy** (Profil `https`): `caddy:2`, Ports 80/443, `Caddyfile` im Repo mit
  `{$BANDMATE_DOMAIN}` → `reverse_proxy app:3000`, setzt `X-Real-IP {remote_host}` (Rate-Limit).
  Kein Body-Limit nötig (Caddy hat keins; Uploads bis 60 MB gehen durch). Volumes für
  Zertifikate. Start: `docker compose --profile https up -d`.

### Health-Endpoint (kleiner App-Eingriff)

`app/api/health/route.ts`: ohne Login, führt `SELECT 1` gegen die DB aus, antwortet
`{ ok: true }` (200) bzw. 503. Gibt **keine** Version/Interna preis (Audit: `/api/version`
ist bewusst nur angemeldet). Der erste Aufruf lädt `lib/db` und löst damit die Migration
aus — genau das macht den Healthcheck zum „DB ist migriert"-Signal. Nebenbei nutzbar für
das Roadmap-Item „Health-Check / Monitoring" im PM2-Betrieb. `proxy.ts`-Matcher schließt
`api` bereits aus.

### Erst-Einrichtung

`docker compose exec app npm run seed` legt Band + Admin an und gibt das Passwort aus;
`npm run superadmin` analog. VAPID-Schlüssel: `docker compose run --rm app npm run push:keys`.

### Doku

- README: neuer Abschnitt „Docker" (Schnellstart, HTTPS-Profil, Update, Backup/Restore im
  Container, Logs), Hinweis dass PM2-Weg unverändert gilt.
- `.env.example`: `BANDMATE_DOMAIN`, `BANDMATE_PORT` ergänzen (kommentiert, nur Docker).
- FEATURES.md: Punkt abhaken. AGENTS.md: Stolperfallen (ein `app`-Container, nie skalieren;
  Cron startet erst nach gesunder App).

## Verifikation

- `docker compose build` und `up -d`; Healthcheck wird „healthy"; `cron` startet danach.
- `exec app npm run seed` → Login im Browser gegen `http://127.0.0.1:3000`, Song anlegen,
  Datei hochladen.
- `exec cron ./scripts/cron.sh --run backup` → Backup unter `/backups` vorhanden.
- `docker compose down && up -d` → Daten noch da.
- Caddy-Profil: mit `BANDMATE_DOMAIN=localhost` (Caddy-internes Zertifikat) erreichbar.
- Vitest für die Health-Route; `npm test`, `npx tsc --noEmit`, `npm run build` weiterhin grün
  (PM2-Pfad unverändert).
- Docker-Tests laufen in einem eigenen Compose-Projekt mit eigenen Volumes — `data/` des
  Repos wird nie gemountet.

## Dem Umsetzer überlassen

- Genaue Liste der in die Runtime-Stage kopierten Pfade.
- Ob `docker-cron.sh` auf die volle Minute synchronisiert oder einfach `sleep 60` macht
  (synchronisieren bevorzugt, damit `cron.sh`-Minutenvergleiche treffen).
- Healthcheck-Werkzeug im Slim-Image (z.B. `node -e "fetch(…)"` statt curl).
