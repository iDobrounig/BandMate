#!/usr/bin/env bash
# BandMate — Taktgeber für die wiederkehrenden Aufgaben im Docker-Betrieb.
#
# Nur für den cron-Container aus docker-compose.yml. Ein klassischer Server
# (PM2) ruft scripts/cron.sh stattdessen per crontab minütlich auf.
#
# Zu Beginn jeder Minute wird scripts/cron.sh gestartet — der kennt den
# Zeitplan (SCHEDULE) und entscheidet, ob gerade etwas fällig ist. Gestartet
# wird im Hintergrund, genau wie crontab es tut: Eine lange Aufgabe (großes
# Backup) blockiert so nicht den Takt; Doppelläufe verhindert die Sperre in
# cron.sh selbst.

set -uo pipefail
cd "$(dirname "$0")/.."

# docker stop schickt SIGTERM — sauber beenden statt 10 s auf SIGKILL zu warten.
trap 'echo "docker-cron: beendet"; exit 0' TERM INT

echo "docker-cron: gestartet (TZ=${TZ:-?}), Zeitplan:"
./scripts/cron.sh --list

while true; do
  # Bis zur nächsten vollen Minute schlafen; `10#` verhindert, dass „08"/„09"
  # als (ungültige) Oktalzahl gelesen wird. sleep im Hintergrund + wait, damit
  # das trap sofort greift.
  sleep $((60 - 10#$(date +%S))) &
  wait $!
  ./scripts/cron.sh &
done
