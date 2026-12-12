# BandMate — Docker-Image für Self-Hosting (siehe README, Abschnitt „Docker").
#
# Der eigene Produktivserver läuft weiterhin mit PM2 (ecosystem.config.js);
# dieses Image ändert daran nichts.
#
# Bewusst KEIN Next.js-„standalone"-Output: der verträgt sich nicht mit
# `next start`, also mit dem PM2-Weg. Stattdessen wandert das komplette
# node_modules ins Image — inklusive tsx, das die Cron-Aufgaben
# (npm run trash:purge / notify:*) brauchen. Größer, aber ohne Eingriff in
# next.config.ts oder package.json.

# ---------------------------------------------------------------- Build
FROM node:22-bookworm-slim AS build
WORKDIR /app

# Werkzeuge für den nativen Build von better-sqlite3 (falls kein Prebuild passt)
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# lib/db öffnet beim Build eine (leere) DB — die landet in einem Wegwerf-
# Verzeichnis, nicht im späteren Daten-Volume. Migriert wird zur Build-Zeit
# nicht (NEXT_PHASE-Guard in lib/db/index.ts).
RUN DATA_DIR=/tmp/build-data npm run build \
 && rm -rf .next/cache /tmp/build-data

# -------------------------------------------------------------- Runtime
FROM node:22-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    DATA_DIR=/data \
    BACKUP_DIR=/backups \
    LOG_DIR=/data/logs \
    TZ=Europe/Vienna \
    NODE_BIN_DIR= \
    NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false

# Die Verzeichnisse existieren im Image und gehören `node`: Docker übernimmt
# Inhalt und Rechte beim ersten Einhängen eines leeren Named Volumes. Ohne das
# gehörte das Volume root, und die App (als `node`) könnte nicht schreiben.
RUN mkdir -p /data /backups && chown node:node /data /backups

COPY --from=build --chown=node:node /app /app

USER node
EXPOSE 3000

# /api/health antwortet erst, wenn lib/db geladen und migriert ist.
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"

# Im Container auf allen Interfaces lauschen; nach außen begrenzt das
# Port-Mapping in docker-compose.yml (Standard: nur 127.0.0.1 des Hosts).
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000", "-H", "0.0.0.0"]
