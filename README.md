# BandMate

Selbst gehostetes Band-Dashboard: Songvorschläge mit Voting, Noten & Audio pro Song, Übe-Status, Bandchat, Setlisten mit Bühnenmodus, Probe- und Gig-Termine mit Zu-/Absagen und Equipment-Verwaltung — alles an einem Ort, für **eine oder mehrere Bands** auf einer Installation. Gebaut für kleine Bands (3–15 Leute je Band).

> **English:** BandMate is a self-hosted dashboard for bands: song suggestions with voting, sheet music & audio per song (incl. in-browser recording), practice status, comments, drag-and-drop setlists with sections/breaks, a full-screen stage mode, rehearsal/gig scheduling with RSVPs and gig logistics, shared equipment tracking, an ICS calendar feed, a built-in metronome and a chord transposer/capo helper. Multi-tenant: run several bands on one install, managed by a super-admin, with content strictly separated per band. Single Node.js process, SQLite, no external services required. UI is currently German only — contributions welcome.

**Stack:** Next.js (App Router) · SQLite (better-sqlite3 + Drizzle) · Tailwind CSS · iron-session — läuft als einzelner Node-Prozess, keine externen Dienste nötig.

![Dashboard](docs/screenshots/dashboard.png)

<table>
  <tr>
    <td><img src="docs/screenshots/song.png" alt="Songseite mit Embeds, Übe-Status und Noten" /></td>
    <td><img src="docs/screenshots/termine.png" alt="Termine mit Zu-/Absagen und Serien" /></td>
  </tr>
</table>

## Features

**Songs**
- Status-Workflow: Vorschlag → In Probe → Repertoire → Archiv, mit **Voting** (Daumen hoch/runter) und **Dubletten-Warnung** beim Vorschlagen
- Stammdaten: Tempo (BPM), Tonart, Capo, Dauer, Lyrics/Akkorde, Notizen
- **Uploads**: Noten pro Instrument (PDF/Bilder, mit Inline-PDF-Viewer) und Audio (mit Player + Seeking) — Audio auch **direkt im Browser aufnehmen** (Proberaum-Mitschnitt)
- **Transponieren** live um Halbtöne (deutsch H/B & englisch B) und **Capo-Rechner** in der Lyrics-Ansicht, optional dauerhaft speichern
- **Links** mit YouTube-/Spotify-Embed, **Bandchat** (Kommentare) und **Übe-Status** pro Mitglied mit Band-Ampel
- **Repertoire-Gedächtnis**: „zuletzt geprobt/gespielt", Rückverweise (in welchen Setlisten/Agenden kommt der Song vor), Sortierung „am längsten nicht gespielt"

**Setlisten & Bühne**
- Beliebig viele Setlisten, duplizierbar, **Drag-&-Drop** über Songs, **Set-Überschriften und Pausen**, Zwischensummen und **Zielzeit-Abgleich**
- **Druck-/PDF-Ansicht** inkl. Lyrics & Akkorden (pro Song oder ganze Setliste, optional transponiert)
- **Bühnenmodus**: Vollbild-Seitenfolge einer Setliste (Wischen/Pfeiltasten, Wake Lock, Noten des eigenen Instruments bzw. Lyrics/Akkorde, eingeblendetes Metronom, Pausen-Countdown) — plus „Notenpult"-Minimalansicht
- **Metronom** (Web Audio) mit Tap-Tempo, vorbelegt mit dem Song-Tempo

**Termine**
- Proben (auch als wöchentliche **Serie**) und Gigs mit **Zu-/Absagen**, optionaler E-Mail beim Anlegen, Setlisten-Verknüpfung
- **Probe-Agenda**: Songs einem Termin zuordnen, mit „✓ x/y können's"-Anzeige
- **Gig-Logistik**: Load-in/Soundcheck/Auftritt, Kontakt, Gage, Anfahrt, Backline
- **ICS-Kalender-Feed** (Abo-URL) mit nativen Erinnerungen, dazu Termin-Erinnerungs-Mails per Cron

**Equipment**
- Gemeinsames Band-Equipment mit Kategorie, Zustand, Standort, Anschaffungskosten und **Kostenbeteiligung** einzelner Mitglieder; Foto- und Rechnungs-Upload je Gerät

**Mitglieder, Bands & System**
- **Mandantenfähig**: mehrere Bands auf einer Installation, Inhalte strikt getrennt. **Super-Admin** verwaltet Bands und Konten global (`/verwaltung`); **Band-Admins** verwalten ihre Mitglieder — direkt mit Passwort oder per **Einladungslink**; ein User kann in mehreren Bands sein und wechselt im Profilmenü
- **Login** mit Passwort-vergessen/-zurücksetzen per E-Mail-Link; alle Seiten und Datei-Downloads geschützt
- **Mitgliederverzeichnis** für alle (Name, Instrument, Kontakt) und **Anwesenheits-Statistik** über die Proben
- **Benachrichtigungen** je Ereignistyp einstellbar (sofort / im Wochen-Digest / nie), plus Termin-Erinnerungen per Cron
- **Papierkorb**: Gelöschtes (Songs, Setlisten, Termine, Equipment, Dateien) bleibt 30 Tage wiederherstellbar, dazu „Rückgängig" direkt nach dem Löschen
- Mobil-taugliches, dunkles „Backstage"-Design mit **PWA** („Zum Homescreen hinzufügen") und Update-Hinweis nach Deploy

Die vollständige Feature-Liste inkl. priorisierter Roadmap steht in **[FEATURES.md](FEATURES.md)**.

## Lokal starten

```bash
npm install
cp .env.example .env        # SESSION_SECRET setzen!
npm run seed                # legt den ersten Admin an (gibt Passwort aus)
npm run dev                 # http://localhost:3000
```

`npm run seed` liest optional `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` aus der Umgebung/.env; ohne Angabe wird `admin@example.com` mit Zufallspasswort angelegt (wird in der Konsole ausgegeben). Nach dem ersten Login das Passwort im Profil ändern. Der Seed-User wird beim ersten Start automatisch zum Band-Admin der aus dem Altbestand angelegten Band „Meine Band".

### Mandantenfähigkeit (mehrere Bands)

BandMate kann mehrere Bands auf einer Installation tragen. Ein **Super-Admin** verwaltet Bands
und Konten global, ist aber selbst nie Bandmitglied und sieht keine Bandinhalte:

```bash
npm run superadmin          # legt ein Super-Admin-Konto an (gibt Passwort aus)
```

Optional über `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` konfigurierbar; ein
bestehendes Konto mit der E-Mail wird zum Super-Admin erhoben. Mehrere Super-Admins sind
möglich — das Script je Person mit eigener `SUPERADMIN_EMAIL` erneut ausführen (nur über
dieses CLI-Script, bewusst nicht aus der Weboberfläche).

Nach dem Login landet der Super-Admin unter `/verwaltung`: dort neue Bands samt erstem
Band-Admin anlegen, Bands umbenennen/deaktivieren, Konten anlegen/bearbeiten und
Bandzugehörigkeiten verwalten. Band-Admins nehmen weitere Mitglieder ihrer Band direkt mit
Passwort oder per Einladungslink auf.

Bestehende Installationen: Beim ersten Start nach dem Update legt ein einmaliger Backfill
automatisch die Band „Meine Band" an, ordnet ihr alle vorhandenen Inhalte zu und macht aus
jedem bestehenden User ein Bandmitglied (bisheriger Admin → Band-Admin). Optional vorher
`DEFAULT_BAND_NAME` setzen, um diese Band anders zu benennen.

## Sprache

Die Oberfläche gibt es auf Deutsch und Englisch. Die Instanz-Standardsprache setzt `DEFAULT_LOCALE=de|en` in der `.env` (Standard: `de`; unbekannte Werte fallen mit Warnung auf `de` zurück).

- **Pro Person:** Jedes Konto wählt seine Sprache im Profil (Super-Admin im eigenen Konto). „Standard der Instanz" folgt `DEFAULT_LOCALE`.
- **Login- und Einladungsseite** folgen der Browsersprache. Nimmt jemand eine Einladung an und die Browsersprache weicht vom Instanz-Standard ab, wird sie im neuen Konto gespeichert.
- **Mails, Push, Digest und Erinnerungen** gehen in der Sprache der jeweiligen Empfänger:in.
- **Instanzweit** (ohne Person als Bezug) gilt `DEFAULT_LOCALE`: Kalender-Feed (ICS), App-Manifest und die Instrument-Vorschläge.

### Neue Sprache beitragen

1. `lib/i18n/<code>/` anlegen und die Struktur von `lib/i18n/de/` spiegeln (`de` ist die Quelle).
2. Die Sprache in `LOCALES` (`lib/i18n/config.ts`) und in `getDictionary` (`lib/i18n/dictionaries.ts`) eintragen.
3. `npx tsc --noEmit` zeigt jeden fehlenden Schlüssel; die Tests prüfen zusätzlich, dass die Platzhalter (`{name}`) und Mehrzahlformen (`{ one, other }`) zum Deutschen passen.
4. `npm run i18n:check` findet hartkodierte UI-Texte im Code (muss 0 Treffer liefern).

Hinweis: Mehrzahlformen kennen derzeit nur `one`/`other` (`PluralForms` in `lib/i18n/translate.ts`). Sprachen mit mehr Plural-Kategorien brauchen zuerst eine Erweiterung dieses Typs.

## Daten


Alle persistenten Daten liegen in `data/` (per `DATA_DIR` konfigurierbar):

- `data/band.db` — SQLite-Datenbank (WAL-Modus)
- `data/uploads/<songId>/…` — hochgeladene Dateien

Schema-Änderungen: `lib/db/schema.ts` anpassen, dann `npm run db:generate` — die Migration in `drizzle/` wird beim nächsten App-Start automatisch angewendet.

## Backup & Restore

> **Wichtig:** Ein simples `cp band.db` ist **kein** gültiges Backup. Die App läuft im WAL-Modus — frisch geschriebene Daten stehen dann noch in `band.db-wal`, und eine Kopie mitten in einem Schreibvorgang kann zerrissen sein. `scripts/backup.sh` nutzt deshalb die Online-Backup-API von SQLite und prüft das Ergebnis anschließend mit `PRAGMA integrity_check`.

```bash
./scripts/backup.sh                      # normaler Lauf
./scripts/backup.sh --label pre-deploy   # Snapshot vor einem Deploy
```

Pro Lauf entsteht ein Verzeichnis:

```
$BACKUP_DIR/2026-07-23_030000/
  band.db          geprüfte Kopie der Datenbank
  uploads.tar.gz   Noten und Audio-Dateien
  MANIFEST.txt     Zeitpunkt, Version, Zeilenzahlen, Prüfergebnis
$BACKUP_DIR/latest -> neuester Lauf
```

Unveränderte Uploads werden nicht neu gepackt, sondern als Hardlink auf den Vorlauf gelegt — eine unveränderte Upload-Sammlung kostet über die ganze Aufbewahrungszeit nur einmal Platz statt einmal pro Nacht.

Alle vier Werte stehen in der `.env` — dieselbe Datei, aus der die App ihr `DATA_DIR` bezieht. Das Script liest sie selbst, es muss also nichts doppelt gepflegt werden. Eine gesetzte Umgebungsvariable (z.B. in der Cron-Zeile) hat Vorrang vor der `.env`.

| Variable | Default | Zweck |
|---|---|---|
| `DATA_DIR` | `<repo>/data` | wie in der App |
| `BACKUP_DIR` | `<DATA_DIR>/../bandmate-backups` | Ablage der Backups — **auf eine andere Platte legen**, sonst nimmt ein Plattenschaden beides mit |
| `RETENTION_DAYS` | `35` | Aufbewahrung. Bewusst länger als die 30-Tage-Frist des Papierkorbs — sonst liegt eine endgültig gepurgte Datei in keinem Backup mehr |
| `KEEP_MIN` | `3` | so viele Läufe bleiben immer erhalten, egal wie alt |

### Wiederkehrende Aufgaben (Cron)

BandMate hat drei automatische Aufgaben: das nächtliche **Backup**, das Leeren des **Papierkorbs** (gelöschte Objekte älter als 30 Tage endgültig entfernen) und die täglichen **Termin-Erinnerungen** (zwei Tage vorher an Unentschiedene, am Vortag an Zusagende — idempotent, ein Doppellauf verschickt nichts doppelt).

Statt drei einzelne Cron-Zeilen zu pflegen, gibt es einen **Dispatcher**: ein Script, das minütlich läuft und anhand einer Zeitplan-Tabelle im Repo entscheidet, was dran ist. Vorteil: Der Zeitplan liegt in Git (versioniert, per Deploy änderbar), und es genügt **ein** Cron-Eintrag.

```bash
crontab -e
```
```cron
* * * * * cd /pfad/zu/BandMate && ./scripts/cron.sh
```

```bash
./scripts/cron.sh --list          # zeigt, was wann läuft
./scripts/cron.sh --run backup    # eine Aufgabe sofort ausführen (zum Testen)
```

- **Zeitzone:** Der Dispatcher setzt `TZ` (Default `Europe/Vienna`), damit die Zeiten lokal gemeint sind — sonst rechnet `date` in der System-Zeitzone (auf einem UTC-Server liefe „6:00" um 8:00). Muss zu `TZ` in `ecosystem.config.js` passen.
- **PATH:** Cron startet mit minimalem `PATH`. Bei mehreren Node-Versionen `NODE_BIN_DIR` in der Cron-Zeile voranstellen (wie bei `deploy.sh`): `… && NODE_BIN_DIR=/usr/local/node22/bin ./scripts/cron.sh`.
- **Logs:** je Aufgabe eine Datei unter `logs/` (per `LOG_DIR` änderbar, z.B. nach `/var/log`). Eine fehlgeschlagene Aufgabe schreibt zusätzlich nach stderr — Cron mailt das, wenn `MAILTO` gesetzt ist.
- **Reihenfolge:** Backup 3:30, Purge 4:00 — der Papierkorb wird erst geleert, wenn der Zustand davor gesichert ist.

Neue periodische Aufgabe? Eine Zeile in der `SCHEDULE`-Tabelle in [`scripts/cron.sh`](scripts/cron.sh).

> **Lieber getrennte Cron-Zeilen?** Die Einzelbefehle funktionieren weiter eigenständig — der Dispatcher orchestriert nur:
> ```cron
> 30 3 * * * cd /pfad/zu/BandMate && ./scripts/backup.sh      >> /var/log/bandmate-backup.log 2>&1
> 0  4 * * * cd /pfad/zu/BandMate && npm run trash:purge      >> /var/log/bandmate-purge.log  2>&1
> 0  6 * * * cd /pfad/zu/BandMate && npm run notify:reminders >> /var/log/bandmate-notify.log 2>&1
> ```

> Die Erinnerungen brauchen konfiguriertes SMTP. Ohne läuft der Job durch, verschickt aber nichts und meldet das im Log.

## Benachrichtigungen

Jedes Mitglied stellt unter `/profil` je Ereignistyp ein, ob es **sofort** benachrichtigt wird (per Mail und/oder Push, siehe unten), alles **gesammelt** im Wochen-Digest oder **nie**. Termin-Erinnerungen kennen nur sofort/nie. Ein Band-Admin kann das auch unter `/mitglieder` für andere setzen. Die Einstellungen gelten kontobezogen; die Mails selbst gehen immer nur an die Mitglieder der jeweiligen Band. Für Mails braucht es konfiguriertes SMTP (siehe oben); den Test dazu gibt es unter `/einstellungen` (Band-Admins). Push (siehe unten) läuft unabhängig davon.

Zwei Kanäle laufen unabhängig vom Mailversand: der **ICS-Feed** bringt native Kalender-Erinnerungen mit (Vortag und zwei Stunden vorher), und die zeitgesteuerten **Termin-Erinnerungen** kommen vom Cron-Job oben.

### Web Push

Sofort-Nachrichten und Termin-Erinnerungen kommen auf Wunsch auch als **Push** direkt aufs Gerät — unabhängig vom Mailserver. Jedes Mitglied aktiviert Push pro Gerät unter `/profil` (oder über den einmaligen Hinweis auf dem Dashboard) und wählt dort den Kanal: **Beides** (Standard), **Push** oder **Mail**. Wer „Push" gewählt hat, aber kein aktives Gerät hat oder bei dem die Zustellung scheitert, bekommt die Nachricht trotzdem per Mail. Der Wochen-Digest bleibt immer Mail. Entwurf: [docs/specs/2026-11-25-web-push-design.md](docs/specs/2026-11-25-web-push-design.md).

**Einrichten (einmal pro Installation):**

```bash
npm run push:keys            # gibt drei .env-Zeilen aus
# → in die .env übernehmen, VAPID_SUBJECT auf eine echte Kontaktadresse setzen
#   (mailto:… oder https://…), dann:
pm2 restart ecosystem.config.js --update-env
```

- **HTTPS ist Pflicht** (Browser erlauben Push nur über HTTPS; `localhost` ist ausgenommen).
- **iPhone/iPad:** Push geht nur in der installierten App (Safari → Teilen → „Zum Home-Bildschirm", iOS 16.4+). Im normalen Safari-Tab zeigt das Profil eine Anleitung.
- **Schlüssel nicht wechseln:** Ein neues Schlüsselpaar macht alle bestehenden Push-Anmeldungen ungültig — alle müssten Push neu aktivieren. Das Profil erkennt das und bietet wieder „Aktivieren" an; dabei wird die alte Anmeldung dieses Geräts entfernt. Geräte, die niemand neu aktiviert, liefern bis dahin Fehler (rote Statuszeile) — sie lassen sich im Profil unter „Meine Geräte" entfernen.
- Ausgeliefert über die Push-Dienste von Google, Apple, Mozilla und Microsoft; die Inhalte sind Ende-zu-Ende verschlüsselt. Der Server schickt nur an diese Dienste (Allowlist).
- Band-Admins sehen unter `/mitglieder`, wer Push auf wie vielen Geräten aktiv hat.
- Ein **Passwortwechsel** meldet die anderen Geräte ab und entfernt auch deren Push-Anmeldung; das Gerät, an dem geändert wurde, behält sie. Ein Passwort-Reset oder ein vom Admin gesetztes Passwort entfernt alle Push-Anmeldungen der Person.
- Fehlen die Schlüssel oder sind sie falsch geformt, ist Push aus und das Log nennt einmalig den Grund (`[push] …`).

## Papierkorb

Songs, Setlisten, Termine, Equipment und hochgeladene Dateien werden nicht sofort gelöscht, sondern landen für **30 Tage** im Papierkorb (`/papierkorb`, im App-Menü verlinkt). Jedes Mitglied kann von dort wiederherstellen; endgültig löschen darf nur ein Band-Admin — das ist die einzige Aktion in BandMate, die sich durch nichts mehr rückgängig machen lässt.

Direkt nach dem Löschen erscheint zusätzlich ein **„Rückgängig"** auf der jeweiligen Liste. Die beiden Wege decken verschiedene Fälle ab: der Fehltipp fällt sofort auf, dass etwas fehlt oft erst Wochen später.

Verweise bleiben beim Löschen erhalten und werden nur ausgeblendet. Ein gelöschter Song verschwindet also aus Setlisten und Probe-Agenden, taucht bei einer Wiederherstellung aber an genau derselben Stelle wieder auf.

> **Der Papierkorb ist kein Backup.** Er schützt 30 Tage lang gegen versehentliches Löschen. Gegen Platten- oder Serverausfälle hilft nur die Datensicherung — und deren Aufbewahrung (`RETENTION_DAYS`, 35 Tage) muss **länger** sein als die Papierkorb-Frist, sonst liegt eine endgültig entfernte Datei in keinem Backup mehr. Wer eine der beiden Zahlen ändert, muss die andere mitdenken.

### Restore

```bash
./scripts/restore.sh              # Lauf interaktiv auswählen
./scripts/restore.sh --dry-run    # nur zeigen, was passieren würde
```

Das Script führt durch alle Schritte und sichert dabei sich selbst ab:

1. **Auswahl** aus allen Läufen in `$BACKUP_DIR`, je Zeile Datum, App-Version und Inhalt (Songs, Termine, Dateien) aus dem `MANIFEST.txt`.
2. **Umfang**: alles · nur die Datenbank · nur die Uploads. „Nur Uploads" hilft, wenn Dateien von der Platte verschwunden sind, die Datenbank aber aktuell ist — dann bleibt alles seither Eingetragene erhalten.
3. **Vorschau** als Differenz: *„songs 42 → 38 (−4), Dateien 130 → 121 (−9), du gehst auf den Stand von vor 6 Tagen zurück."* Der Schritt, der verhindert, dass man versehentlich einen zu alten Lauf erwischt.
4. **Bestätigung** durch Abtippen des Laufnamens — ein Tastendruck ließe sich blind wegdrücken, das Datum muss man lesen.
5. **Sicherheitsnetz**: `backup.sh --label vor-restore` sichert den *jetzigen* Stand, bevor irgendetwas angefasst wird.
6. **App stoppen** über PM2 (sonst schreibt sie weiter in die alte Datenbank), am Ende wieder starten.
7. **Beiseitelegen statt löschen**: das Ersetzte wandert nach `<DATA_DIR>.vor-restore-<Zeitstempel>`.
8. **Kontrolle**: `integrity_check`, Zeilenzahlen gegen das `MANIFEST.txt`, Dateizahl der Uploads. Weicht etwas ab, bleibt die App gestoppt und das Script nennt den Weg zurück.

Weitere Optionen: `--run <name>` wählt einen Lauf direkt, `--scope alles|db|uploads` den Umfang, `PM2_NAME=…` einen abweichenden Prozessnamen. Ohne Terminal (Cron, Pipe) verweigert das Script den Dienst — ein Restore ohne Bestätigung soll es nicht geben.

> **Einzelne Songs oder Dateien holt man nicht hiermit zurück**, sondern über den [Papierkorb](#papierkorb). Ein selektives Zurückspielen einzelner Datensätze wäre kein Restore, sondern ein Merge: alte IDs sind womöglich neu vergeben, Verweise zeigen auf inzwischen gelöschte Mitglieder oder Setlisten. Klare Arbeitsteilung — **Papierkorb für Einzelstücke, Restore für Katastrophen.**

Der Ablauf wurde am 23.07.2026 vollständig durchgespielt: Datenverlust simuliert (zwei Songs und ein Upload-Ordner gelöscht), zurückgespielt, Zeilenzahlen und Dateien wieder identisch. Ebenfalls geprüft: falsche Bestätigung bricht folgenlos ab, `--scope uploads` lässt die Datenbank unangetastet, ohne Terminal wird abgelehnt. **Nach jeder Änderung an Schema, Backup- oder Restore-Script erneut proben** — ein Backup, das nie zurückgespielt wurde, ist kein Backup.

<details>
<summary>Von Hand, falls das Script einmal nicht läuft</summary>

```bash
pm2 stop bandmate                                    # sonst schreibt sie weiter
mv /var/bandmate-data /var/bandmate-data.alt-$(date +%F)
mkdir -p /var/bandmate-data

SRC=/mnt/backup/bandmate/latest
cat "$SRC/MANIFEST.txt"                              # Zeitpunkt und Zahlen plausibel?
cp "$SRC/band.db" /var/bandmate-data/band.db
tar xzf "$SRC/uploads.tar.gz" -C /var/bandmate-data

sqlite3 /var/bandmate-data/band.db "pragma integrity_check; select count(*) from songs;"
pm2 start ecosystem.config.js
```

`band.db-wal` und `band.db-shm` gibt es im Backup nicht und sie sollen auch nicht zurückkopiert werden: die Backup-Datei ist in sich vollständig, alte WAL-Reste würden sie nur beschädigen.
</details>

## Docker

Der schnellste Weg zur eigenen Instanz: [`docker-compose.yml`](docker-compose.yml) startet die App und einen Cron-Container für die wiederkehrenden Aufgaben (Backup, Papierkorb, Erinnerungen, Wochen-Digest), optional Caddy für HTTPS. Voraussetzung: Docker mit Compose v2 (≥ 2.24). Der klassische Weg mit PM2 (nächster Abschnitt) gilt unverändert weiter.

### Schnellstart

```bash
git clone https://github.com/iDobrounig/BandMate.git
cd BandMate
cp .env.example .env
# in .env: SESSION_SECRET setzen (openssl rand -base64 32) und APP_URL anpassen
docker compose up -d                          # baut das Image, startet app + cron
docker compose exec app npm run superadmin    # Super-Admin anlegen (Passwort wird ausgegeben)
```

Danach `http://127.0.0.1:3000` öffnen, als Super-Admin anmelden und unter `/verwaltung` die erste Band samt Band-Admin anlegen (siehe „Mandantenfähigkeit"). Der Band-Admin nimmt weitere Mitglieder per Einladungslink auf.

- **Daten** liegen im Volume `bandmate-data` (SQLite + Uploads), **Backups** im Volume `bandmate-backups`. `DATA_DIR`/`BACKUP_DIR` sind im Container fest verdrahtet, Werte aus der `.env` werden dafür ignoriert.
- **Port:** Die App ist nur auf `127.0.0.1:3000` des Hosts erreichbar (anderer Port: `BANDMATE_PORT` in der `.env`). Von außen geht es über HTTPS — per Caddy-Profil oder eigenem Reverse-Proxy. Über reines HTTP im LAN klappt das Login nicht: das Session-Cookie ist in Produktion `Secure`, und das akzeptiert der Browser nur über HTTPS oder `localhost`.
- **Nie skalieren:** genau ein `app`-Container (SQLite, siehe unten). Der `cron`-Container startet erst, wenn die App gesund ist — beim ersten Start migriert die App die Datenbank.
- Weitere Einstellungen (SMTP, Web Push, `APP_URL`, `TZ`, `DEFAULT_LOCALE`) wie gewohnt in der `.env`; nach Änderungen `docker compose up -d`.
- VAPID-Schlüssel für Web Push: `docker compose run --rm app npm run push:keys`, Ausgabe in die `.env` übernehmen.

### HTTPS mit Caddy

```bash
# in .env: BANDMATE_DOMAIN=band.example.com
docker compose --profile https up -d
```

Caddy holt das Zertifikat automatisch bei Let's Encrypt. Voraussetzung: Der DNS-Eintrag der Domain zeigt auf den Server, die Ports 80 und 443 sind offen. Fehlt `BANDMATE_DOMAIN`, startet Caddy nicht und sagt das in `docker compose logs caddy`.

**Eigener Reverse-Proxy statt Caddy:** auf `127.0.0.1:3000` weiterleiten, `X-Real-IP` auf die Client-IP setzen (das Login-Rate-Limit liest sie von dort) und Uploads bis mindestens 60 MB erlauben — Beispiel siehe „Reverse-Proxy (nginx-Beispiel)" unten.

### Update, Logs, Backup

```bash
git pull && docker compose up -d --build      # Update, Daten bleiben erhalten
docker compose logs -f app cron               # Logs (Details der Cron-Aufgaben: /data/logs im Volume)
docker compose exec cron ./scripts/cron.sh --list         # Zeitplan anzeigen
docker compose exec cron ./scripts/cron.sh --run backup   # Backup sofort ausführen
```

> **Achtung:** `docker compose down -v` löscht die Volumes — und damit **alle Daten und Backups**. Zum Anhalten genügt `docker compose down` (ohne `-v`) oder `docker compose stop`.

Das Backup-Volume liegt auf derselben Platte wie die Daten. Für echte Sicherheit die Backups regelmäßig vom Server wegkopieren oder `/backups` in einer `docker-compose.override.yml` auf eine andere Platte legen:

```yaml
services:
  app:
    volumes: ["/mnt/backup/bandmate:/backups"]
  cron:
    volumes: ["/mnt/backup/bandmate:/backups"]
```

Der Container läuft als User `node` (UID 1000) — das Host-Verzeichnis muss ihm gehören, sonst scheitert jedes Backup still (Fehler nur in `docker compose logs cron`):

```bash
sudo mkdir -p /mnt/backup/bandmate && sudo chown 1000:1000 /mnt/backup/bandmate
docker compose up -d
docker compose exec cron ./scripts/cron.sh --run backup   # prüfen: muss durchlaufen
```

**Restore** aus dem letzten Backup. Zuerst den aktuellen Stand sichern — sonst gibt es keinen Weg zurück, falls der falsche Lauf erwischt wird —, dann App und Cron anhalten:

```bash
docker compose exec cron ./scripts/backup.sh --label vor-restore
docker compose exec cron ls /backups          # gewünschten Lauf heraussuchen
RUN=2026-07-23_030000                         # ← NICHT latest: das ist jetzt die Sicherung von eben
docker compose stop app cron
docker compose run --rm --no-deps -e RUN="$RUN" app sh -c '
  B="/backups/$RUN" && test -f "$B/band.db" &&
  rm -f /data/band.db-wal /data/band.db-shm &&
  cp "$B/band.db" /data/band.db &&
  rm -rf /data/uploads && tar xzf "$B/uploads.tar.gz" -C /data'
docker compose start app cron
```

Zurück zum Stand vor dem Restore: dieselben Schritte mit dem `…_vor-restore`-Lauf.

## Produktiv-Deployment

Die App läuft als **ein** Node-Prozess (Next.js `next start`) unter [PM2](https://pm2.keymetrics.io/), standardmäßig auf **Port 8059**, und wird üblicherweise über einen Reverse-Proxy (nginx/Apache) mit HTTPS nach außen gestellt. Voraussetzung: Node ≥ 20.9 und PM2 (`npm install -g pm2`) auf dem Server.

> **Mehrere Node-Versionen am Server?** Ein Aufruf wie `/usr/local/node22/bin/npm run build` genügt **nicht** — `npm` und `next` starten via `#!/usr/bin/env node` und nehmen dann das `node` aus dem PATH (oft eine ältere Default-Version). Stell die gewünschte Version dem PATH voran, dann nutzen `node`/`npm`/`next` einheitlich diese:
> ```bash
> export PATH="/usr/local/node22/bin:$PATH"
> ```
> Für `deploy.sh` und PM2 gibt es dafür die Variablen `NODE_BIN_DIR` bzw. `NODE_BIN` (siehe unten).

### 1. Erstinstallation

```bash
git clone https://github.com/iDobrounig/BandMate.git
cd BandMate
cp .env.example .env          # anschließend ausfüllen (siehe unten)
npm install
npm run build
npm run seed                  # nur beim ersten Mal — legt den Admin an (Passwort wird ausgegeben)
```

Pflicht- und optionale Werte in der `.env`:

| Variable | | Zweck |
|---|---|---|
| `SESSION_SECRET` | **Pflicht** | Session-Verschlüsselung, mind. 32 Zeichen: `openssl rand -base64 32` |
| `APP_URL` | empfohlen | öffentliche URL (z.B. `https://band.example.com`) — für Links in E-Mails |
| `DATA_DIR` | empfohlen | absoluter Pfad zum Datenverzeichnis **außerhalb** des Clone-Ordners, damit `git pull` die Daten nie berührt (z.B. `/var/bandmate-data`) |
| `BACKUP_DIR` | empfohlen | Ablage der Backups, am besten auf einer **anderen Platte** als `DATA_DIR` (siehe „Backup & Restore") |
| `SMTP_HOST` … `SMTP_FROM` | optional | E-Mail-Versand; ohne diese Werte werden keine Mails verschickt |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | optional | Web Push (siehe „Benachrichtigungen"); ohne alle drei Werte ist Push aus |

> **`SMTP_PORT` und `SMTP_SECURE` gehören zusammen** — die falsche Paarung ist der häufigste Grund, warum keine Mails ankommen:
> | Port | `SMTP_SECURE` | |
> |---|---|---|
> | `465` | `true` | TLS von Anfang an |
> | `587` | `false` | Klartext-Verbindung, die per STARTTLS verschlüsselt wird — `false` heißt hier **nicht** unverschlüsselt |
>
> `587` mit `true` erzeugt beim Verbindungsaufbau `SSL routines … wrong version number`: die App spricht TLS, der Server antwortet im Klartext. Der Versand scheitert dann **still** — `notifyBand()` loggt den Fehler nur. Nach jeder Änderung `pm2 restart ecosystem.config.js --update-env` und den **SMTP-Test unter `/einstellungen`** laufen lassen; der zeigt den echten Fehler in der Oberfläche.

> Der Port wird **nicht** über die `.env`, sondern in [`ecosystem.config.js`](ecosystem.config.js) gesetzt.

### 2. Start mit PM2

Konfiguration: [`ecosystem.config.js`](ecosystem.config.js) — Prozessname `bandmate`, Port 8059, fork-Modus, **eine** Instanz (wegen SQLite kein cluster-Modus, sonst Schreibkonflikte).

```bash
pm2 start ecosystem.config.js   # App starten
pm2 save                        # aktuelle Prozessliste merken
pm2 startup                     # PM2 beim Server-Boot autostarten (ausgegebenen Befehl ausführen)
pm2 logs bandmate               # Logs ansehen
pm2 status                      # Übersicht
```

Port oder Speicherlimit ändern: Werte in `ecosystem.config.js` anpassen, dann `pm2 restart ecosystem.config.js --update-env`.

Läuft der PM2-Daemon unter einer zu alten Node-Version, die App aber soll Node 22 nutzen, den Interpreter beim Start festnageln:
```bash
NODE_BIN=/usr/local/node22/bin/node pm2 start ecosystem.config.js
```
Der Wert landet in `ecosystem.config.js` als `interpreter` und bleibt über `pm2 save` erhalten.

### 3. Reverse-Proxy (nginx-Beispiel)

```nginx
server {
    server_name band.example.com;

    client_max_body_size 60m;          # sonst scheitern Audio-Uploads (bis 50 MB)

    location / {
        proxy_pass http://127.0.0.1:8059;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

HTTPS anschließend z.B. per Certbot einrichten. (Apache: `ProxyPass / http://127.0.0.1:8059/` plus `LimitRequestBody 62914560`.)

> **Sicherheit:** Die App lauscht nur auf `127.0.0.1:8059` (`-H` in `ecosystem.config.js`,
> abweichend per `BIND_HOST`) und ist damit ausschließlich über den Proxy erreichbar. Die
> `X-Real-IP`/`X-Forwarded-Proto`-Header oben sind Pflicht: Rate-Limits zählen pro
> `X-Real-IP`, und `X-Forwarded-Proto: https` schaltet `Secure`-Cookie und
> `upgrade-insecure-requests` ein. Security-Header (HSTS, CSP mit Nonce, Frame-Schutz …)
> setzt die App selbst (`next.config.ts`, `proxy.ts`) — am Proxy nichts zusätzlich nötig.
> Prüfen: `ss -ltnp | grep 8059` zeigt `127.0.0.1:8059`; `curl -sI https://<domain>/login`
> zeigt `content-security-policy`. Details: [docs/audit-2026-12.md](docs/audit-2026-12.md).
>
> **Hosting-Panel statt eigenem nginx/Apache:** Das Proxy-Ziel muss `http://127.0.0.1:8059/`
> sein — nicht die öffentliche Server-IP. Zeigt es auf eine andere Adresse, meldet der Proxy
> 503 (Next lauscht dort nicht); vorübergehend hilft
> `pm2 delete bandmate && BIND_HOST=0.0.0.0 pm2 start ecosystem.config.js && pm2 save`.

### 4. Updates einspielen

Nach einem Push auf `main` auf dem Server im App-Verzeichnis:

```bash
./deploy.sh
```

Das Script macht `git pull` → `npm install` → `npm run build` → **Snapshot** → `pm2 restart --update-env`. DB-Migrationen laufen automatisch beim Neustart; `data/` (SQLite + Uploads) und `.env` bleiben unangetastet.

Der Snapshot (`./scripts/backup.sh --label pre-deploy`) läuft direkt vor dem Neustart — also bevor eine neue Migration die DB anfasst. Schlägt er fehl, bricht das Deployment ab, **bevor** etwas verändert wurde. Notfalls überspringbar mit `SKIP_BACKUP=1 ./deploy.sh`, aber dann ohne Netz.

Bei mehreren Node-Versionen die gewünschte übergeben (setzt PATH **und** den PM2-Interpreter):
```bash
NODE_BIN_DIR=/usr/local/node22/bin ./deploy.sh
```
Alternativ `NODE_BIN_DIR` fest oben in `deploy.sh` eintragen, dann genügt `./deploy.sh`.

### Vor dem Livegang

- `SESSION_SECRET` gesetzt? (sonst läuft die App mit unsicherem Dev-Geheimnis)
- **Super-Admin anlegen** (`npm run superadmin`), falls du mehrere Bands verwalten willst — eigenes Konto, nie Bandmitglied (→ Abschnitt „Mandantenfähigkeit")
- Seed-Admin `admin@example.com` nach dem ersten echten Login entfernen: aus der Band nehmen (`/mitglieder`, als Band-Admin) bzw. global sperren (`/verwaltung`, als Super-Admin)
- Backup als Cron-Job einrichten und **einmal einen Restore proben** (→ Abschnitt „Backup & Restore"). `BACKUP_DIR` auf eine andere Platte legen als `DATA_DIR`
- Zeitzone prüfen: `ecosystem.config.js` setzt `TZ` auf `Europe/Vienna`. Steht der Server
  woanders, den Wert dort anpassen oder `TZ` beim Start mitgeben — sonst zeigt die App
  alle Zeitstempel in der Server-Zeitzone an.

Vollständige Checkliste: [FEATURES.md](FEATURES.md), Abschnitt „Vor dem ersten echten Deployment".

## Scripts

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklung |
| `npm run build` / `npm start` | Produktion |
| `npm run seed` | Ersten Admin anlegen (no-op, wenn User existieren) |
| `npm run superadmin` | Super-Admin-Konto anlegen/erheben (globale Band-/Nutzer-Verwaltung) |
| `npm run db:generate` | Drizzle-Migration aus Schema-Änderungen erzeugen |
| `./scripts/backup.sh` | Backup von DB + Uploads (für Cron; siehe „Backup & Restore") |
| `./scripts/restore.sh` | Backup zurückspielen — mit Vorschau, Bestätigung und Sicherheitsnetz |
| `./scripts/cron.sh` | Cron-Dispatcher (ein Eintrag, minütlich); `--list` / `--run <name>` |
| `npm run i18n:check` | Findet hartkodierte UI-Texte (muss 0 Treffer liefern) |
| `npm test` | Tests (Vitest, Query-Ebene) |
| `npm run trash:purge` | Papierkorb endgültig aufräumen (für Cron) |
| `./deploy.sh` | Produktiv-Update auf dem Server (pull, install, build, Snapshot, PM2-restart) |

## Versionierung

[SemVer](https://semver.org/lang/de/) (`MAJOR.MINOR.PATCH`), Git-Tags `vX.Y.Z`. Änderungen stehen im [CHANGELOG.md](CHANGELOG.md), der Release-Ablauf in [RELEASING.md](RELEASING.md).

## Lizenz

[MIT](LICENSE) — frei nutzbar, auch für eure Band. Pull Requests willkommen.
