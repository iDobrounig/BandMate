# BandMate — Feature-Liste & Roadmap

Stand: 13.12.2026 · Diese Liste ist das zentrale Dokument für „Was kann die App / was kommt als Nächstes".
Grundlage der Priorisierung: [docs/review-2026-07.md](docs/review-2026-07.md).

## ✅ Umgesetzt

### Songs
- [x] Songvorschläge mit Status-Workflow: **Vorschlag → In Probe → Repertoire → Archiv**
- [x] Stammdaten: Titel, Interpret, Tempo (BPM), Tonart, Capo, Dauer, Notizen
- [x] Lyrics & Akkorde (Monospace-Ansicht)
- [x] **Transponieren**: Akkordzeilen live ±Halbton (deutsch H/B + englisch B), Tonart wandert mit, optional dauerhaft speichern
- [x] Links mit **YouTube-/Spotify-Embed**
- [x] **Noten-Upload pro Instrument** (PDF/Bilder, max. 20 MB) mit **Inline-PDF-Viewer**
- [x] **Audio-Upload** (MP3/M4A/WAV/OGG/FLAC, max. 50 MB) mit Browser-Player inkl. Seeking
- [x] **Voting** (👍/👎) auf Vorschläge, mit Wer-hat-gestimmt-Tooltip
- [x] **Übe-Status** pro Mitglied (offen / übe noch / kann ich) mit Band-Ampel
- [x] **Bandchat**: Kommentare pro Song (eigene/Admin löschen)
- [x] Suche, Status-Tabs, Sortierung (Votes/Titel/Neueste)
- [x] **Metronom** (Web Audio) mit Tap-Tempo, vorbelegt mit Song-BPM

### Setlisten
- [x] Beliebig viele Setlisten (Name, Datum, Notizen), **duplizierbar** als Basis fürs nächste Programm
- [x] Songs aus Repertoire/In-Probe hinzufügen, **Drag-&-Drop-Reihenfolge**
- [x] Notiz pro Song (z.B. „Pause danach"), Gesamtdauer
- [x] **Druck-/PDF-Ansicht**, wahlweise vollständig (Tonart/Capo/Tempo/Dauer) oder kompakt (nur Tonart/Tempo, mehr Songs pro Seite)

### Termine
- [x] **Proben & Gigs** (farblich unterschieden), Datum/Uhrzeit/Ort/Notizen
- [x] Proben als **wöchentliche Serie** (materialisierte Einzeltermine, einzeln absagbar; löschen einzeln oder ganze Serie)
- [x] **Zu-/Absagen** (✓/?/✗) mit Kommentar, Übersicht aller Rückmeldungen
- [x] Verknüpfung mit Setliste
- [x] Optionale **E-Mail an die Band beim Anlegen** (Checkbox)
- [x] Vergangene Termine einklappbar
- [x] **Probe-Agenda**: Songs einem Termin zuordnen, mit „✓ x/y können's"-Anzeige
- [x] **ICS-Kalender-Feed**: Termine als Abo in Handy-/Google-Kalender (geheime Token-URL)

### Mitglieder & System
- [x] Login (Session-Cookie), alle Seiten geschützt, Datei-Downloads nur mit Login
- [x] **Passwort vergessen / zurücksetzen** per E-Mail-Link (1 h gültig, einmal verwendbar) — *seit 1.9.0*
- [x] Admin legt Mitglieder an, setzt Passwörter, vergibt Rollen, entfernt Mitglieder — über eigene Seiten `/mitglieder/neu` (inkl. Einladungslink) und `/mitglieder/[id]/bearbeiten`
- [x] **Admin bearbeitet Mitglieder** (Name, E-Mail, Instrument, Benachrichtigungen) auf eigener Seite im Profil-Stil
- [x] Jedes Mitglied bearbeitet das eigene Profil (Name, Instrument, Passwort, Benachrichtigungen) unter `/profil`
- [x] E-Mail-Benachrichtigung bei neuem Vorschlag / Kommentar / Termin (wenn SMTP konfiguriert)
- [x] **Web-Push-Benachrichtigungen** (zusätzlich zu Mail) — *seit 2.3.0, produktiv seit
  25.11.2026, auf iPhone (Homescreen-App) und Mac-Chrome bestätigt*
  Sofort-Nachrichten und Termin-Erinnerungen auch als Push aufs Gerät. Aktivieren pro Gerät
  im Profil (plus einmaliger Dashboard-Hinweis), Kanalwahl Beides/Push/Mail mit
  Mail-Rückfall, Test-Push, Geräteliste, Abo-Abmeldung beim Logout, Push-Status für Admins.
  Passwortwechsel entfernt die Push-Abos der abgemeldeten Geräte. Service Worker ohne
  `fetch`-Handler (kein Caching), Endpoint-Allowlist gegen SSRF, Prüfung der VAPID-Werte.
  Seit 2.3.1 Hinweis auf „Nicht stören“/Fokus, wenn ein Test-Push scheinbar nicht ankommt
  (die häufigste Ursache — so auch beim ersten Produktivtest).
  Einrichtung: `npm run push:keys` → `.env` (eigenes Schlüsselpaar je Server). Entwurf:
  [docs/specs/2026-11-25-web-push-design.md](docs/specs/2026-11-25-web-push-design.md),
  Plan: [docs/superpowers/plans/2026-11-25-web-push.md](docs/superpowers/plans/2026-11-25-web-push.md)
- [x] **SMTP-Test-Funktion** unter `/einstellungen` (nur Admin) — Verbindung prüfen + echte Test-Mail — *seit 1.6.0, verschoben in den Einstellungs-Bereich*
- [x] **Hilfe-Seite** `/hilfe` mit Screenshots, verlinkt im Menü-Popup der Bottom-Nav — *seit 1.8.0*
- [x] Dashboard: heiße Vorschläge, in Probe, nächste Termine mit RSVP-Status, letzte Kommentare
- [x] Mobile-taugliches, dunkles „Backstage"-Design
- [x] **Floating-Bottom-Nav**: obere Leiste entfällt, Navigation schwebt zentriert am
  unteren Rand (mobil nur Icons, Desktop Icon + Label); Profil/Hilfe/Einstellungen (Admin)/Papierkorb/Logout
  in einem Menü-Popup rechts; Band-Logo oben auf dem Dashboard
- [x] **App-Icon/Favicon + PWA-Manifest** — „Zum Homescreen hinzufügen" wie eine echte App
- [x] **Update-Banner nach Deploy**: erkennt über eine Build-Kennung (`/api/version`), wenn
  der Server aktualisiert wurde, und bietet einen wegklickbaren „Neu laden"-Hinweis — prüft
  beim Zurückkehren in den Tab und alle paar Minuten, meldet sich nur bei echt neuer Version

---

## 🔜 Roadmap

Gegliedert in **Wellen**. Eine Welle = ein Release. Reihenfolge ist bewusst und nicht
verhandelbar: Welle 0 schützt die Daten, Welle 1 hält die Band in der App, erst danach
kommen neue Fähigkeiten. Begründung: [docs/review-2026-07.md](docs/review-2026-07.md).

### Welle 0 — Datensicherheit *(nächstes Release, blockiert alles andere)*

> **Warum zuerst:** Aktuell ist ein Fehltipp oder eine fehlerhafte Migration von einem
> vollständigen, unwiederbringlichen Datenverlust getrennt. Alle Noten, Aufnahmen und die
> Bandhistorie liegen in einer SQLite-Datei plus einem Upload-Ordner — ohne Sicherung, ohne
> Papierkorb, ohne Rollback.

- [x] **Automatisches Backup** — *erledigt 23.07.2026*
  `scripts/backup.sh` + `scripts/backup-db.js`: DB über die SQLite-Online-Backup-API
  (WAL-sicher), anschließend mit `PRAGMA integrity_check` geprüft, dazu `uploads.tar.gz`
  und ein `MANIFEST.txt` mit Zeilenzahlen. Unveränderte Uploads werden als Hardlink auf den
  Vorlauf gelegt statt neu gepackt. Rotation nach `RETENTION_DAYS` (35) mit Untergrenze
  `KEEP_MIN` (3). Sperre gegen Parallelläufe inkl. Erkennung verwaister Sperren,
  Aufräumen halbfertiger Läufe bei Abbruch. Cron-Beispiel im README.
  Dazu `scripts/restore.sh` mit Auswahl aus den vorhandenen Läufen, Umfang
  (alles/nur DB/nur Uploads), Differenz-Vorschau, getippter Bestätigung,
  Sicherheitsnetz-Backup und Kontrolle gegen das Manifest. Einmal vollständig
  durchgespielt — ein Backup, das nie zurückgespielt wurde, ist kein Backup.

- [x] **Pre-Migration-Snapshot in `deploy.sh`** — *erledigt 23.07.2026*
  `./scripts/backup.sh --label pre-deploy` läuft direkt vor `pm2 restart`, also bevor die
  Auto-Migration die DB anfasst. Schlägt er fehl, bricht das Deployment ab, bevor etwas
  verändert wurde (`SKIP_BACKUP=1` als bewusster Notausgang).

- [x] **Papierkorb statt hartem Löschen (Soft Delete)** — *erledigt 23.07.2026. Entwurf:
  [docs/specs/2026-07-23-papierkorb-design.md](docs/specs/2026-07-23-papierkorb-design.md)*
  `deletedAt`/`deletedById` auf `songs`, `setlists`, `events`, `attachments` (Kommentare
  bleiben bewusst Hartlöschung). Verweise aus Setlisten und Probe-Agenden bleiben stehen und
  werden nur ausgeblendet — dadurch ist Wiederherstellen trivial korrekt. `/papierkorb` für
  alle sichtbar (Footer-Link), 30 Tage Frist, endgültig löschen nur Admin. Zusätzlich ein
  „Rückgängig"-Band direkt nach dem Löschen und ein Löschdialog, der vorher nennt, in wie
  vielen Setlisten und Agenden der Song vorkommt. Dateien verlassen die Platte erst beim
  endgültigen Löschen. Aufräumen per `npm run trash:purge` (Cron) und beim Öffnen von
  `/papierkorb`. 27 Tests, per Mutationsprobe abgesichert.

- [x] **Löschen-Buttons auf Touchgeräten erkennbar machen** — *erledigt 23.07.2026*
  `.btn-danger` trägt jetzt dauerhaft rote Kontur und Schrift, Hover nur noch als
  Verstärkung. Neue Klasse `.link-danger` für die Text-/✕-Varianten in Listenzeilen, die
  dasselbe Problem hatten. In der Mitgliederverwaltung nur noch in der zerstörenden
  Richtung („Deaktivieren", nicht „Aktivieren").

- [x] **Zeitzone festnageln** — *erledigt 23.07.2026*
  `TZ` in `ecosystem.config.js` (Default `Europe/Vienna`, per Env überschreibbar),
  Hinweis im README unter „Vor dem Livegang".

- [x] **Minimaler Test-Rahmen** — *erledigt 23.07.2026*
  Vitest mit Test-DB in einem Temp-`DATA_DIR` (`tests/setup.ts`), Fixtures mit einem
  vollständigen Bandzustand und 14 Tests gegen `fetchSongList`, `fetchSongDetail`,
  `fetchSetlists` und `fetchEvents`. `npm test`. Per Mutationsprobe bestätigt, dass die
  Tests bei echten Fehlern anschlagen. Aus der Kür wurde eine Voraussetzung: der
  Papierkorb-Umbau berührt 26 Lesestellen, das ist nicht durchklickbar.

### Welle 1 — Aktivierung *(die App muss sich melden)*

> **Warum:** BandMate ist heute eine reine Pull-App — es passiert nur etwas, wenn jemand
> aktiv die Seite öffnet. Ohne Rückholkanal ist der typische Verlauf: Woche 1 begeistert,
> Woche 4 nur noch der Betreiber, Monat 3 tot.
>
> **Entwurf abgestimmt 23.07.2026:**
> [docs/specs/2026-07-23-benachrichtigungen-design.md](docs/specs/2026-07-23-benachrichtigungen-design.md)
> — System-Cron als Auslöser, Schalter je Ereignistyp (sofort/gesammelt/nie),
> Statuszeile fürs Admin-Dashboard, zwei Erinnerungen mit verschiedenem Zweck.
> Verschärft durch den Betrieb: Der SMTP-Versand war wochenlang still kaputt. Bei
> Erinnerungen wäre das schlimmer als heute — dann verlässt sich die Band darauf.

- [x] **Kalender-Erinnerungen (`VALARM`) im ICS-Feed** — *erledigt 23.07.2026*
  Zwei Alarme je Termin mit Uhrzeit (Vortag zur selben Zeit, zwei Stunden vorher), einer
  bei ganztägigen (mittags am Vortag — `-P1D` wäre dort Mitternacht). Native
  Handy-Erinnerung ohne Berechtigung, ohne Service Worker, unabhängig vom Mailversand.
  Dabei zusätzlich die RFC-5545-Zeilenfaltung nachgeholt, die vorher fehlte.
  10 Tests für `buildIcs`, per Mutationsprobe abgesichert.

- [x] **Erinnerungs-Mail vor Terminen** — *erledigt 23.07.2026*
  `npm run notify:reminders` (Cron): zwei Tage vorher an Unentschiedene, am Vortag an
  Zusagende (mit Ort, Zeit, Agenda). Idempotent über das Versand-Log
  (`notification_log`, Unique-Index je Empfänger/Termin/Sorte); ein Fehlversuch blockiert
  den nächsten Lauf nicht. Jeder Lauf wird in `notification_runs` festgehalten — Grundlage
  für die Statuszeile aus dem nächsten Häppchen. 12 Tests, per Mutationsprobe abgesichert.

- [x] **Wochen-Digest** — *erledigt 23.07.2026*
  `npm run notify:digest` (Cron, So 18:00 im Dispatcher): offene Punkte + „gesammelt"-Posten
  der letzten 7 Tage je nach Einstellungen. Idempotent je ISO-Woche, leer = keine Mail,
  pro Mitglied abschaltbar. 8 Tests, per Mutationsprobe abgesichert, gegen Mailpit geprüft.

- [x] **Getrennte Benachrichtigungs-Schalter** — *erledigt 23.07.2026*
  Matrix `(Mitglied × Ereignistyp × Kanal)` mit drei Stufen (sofort/gesammelt/nie), UI auf
  `/profil` und `/mitglieder`, `notifyBand()` filtert nach `kind`. Gespeichert werden nur
  Abweichungen vom Standard — ein später ergänzter Ereignistyp bekommt dadurch ohne
  Nachmigration einen sinnvollen Wert. Die `channel`-Spalte steht schon bereit, damit Web
  Push ohne zweite Schema-Migration dazukommt. Migration 0005/0006 überführt den alten
  `notifyByEmail`-Schalter; gegen eine Kopie der echten Daten geprüft.
  13 Tests, per Mutationsprobe abgesichert.

- [x] **„Band benachrichtigen" auch beim Bearbeiten von Terminen** — *erledigt 23.07.2026*
  Checkbox im Edit-Modus (vorausgewählt), Mail nur bei Änderung von Datum/Uhrzeit/Ort mit
  konkretem alt → neu. Titel/Notiz/Setliste lösen nichts aus. Beim Anlegen jetzt Default an.
  Reine, testbare Änderungserkennung (`lib/event-notify.ts`), gegen Mailpit Ende-zu-Ende
  geprüft.

- [x] **Statuszeile für Admins** (Teil des Dashboards) — *erledigt 23.07.2026*
  Zeigt den letzten Erinnerungs-Lauf aus `notification_runs`, wird ab 2 Tagen ohne Lauf
  oder bei Fehlern auffällig. Das Sicherheitsnetz zum Cron-Dispatcher.

- [x] **Dashboard: „Was für dich ansteht"** — *erledigt 23.07.2026, erweitert
  10.08.2026 um „Nächste Probe & Gig" (siehe unten).*
  Block ganz oben mit offenen Zu-/Absagen (14 Tage), ungestimmten Vorschlägen, ungeübten
  Agenda-Songs und neuen Kommentaren seit dem letzten Besuch (`lastSeenAt`). `lib/todo.ts`,
  15 Tests, per Mutationsprobe abgesichert.
- [x] **Dashboard: „Nächste Probe & Gig"** — *erledigt 10.08.2026, Platzierung
  überarbeitet 11.08.2026. Entwurf:
  [docs/superpowers/specs/2026-08-10-naechste-programme-design.md](docs/superpowers/specs/2026-08-10-naechste-programme-design.md)*
  Zeitlich nächste Probe **und** nächster Gig getrennt, mit Probe-Agenda bzw. — falls
  keine Agenda — der verknüpften Setliste (Name + Songzahl). Reine Information
  unabhängig vom eigenen Übe-Status. Stand jetzt als zwei Zeilen ganz oben im Block
  „Was für dich ansteht" (ursprünglich eigene Seitenspalten-Karte — auf Mobilgeräten,
  der Hauptnutzung, ging die dort unter). Der Block verschwindet dadurch nicht mehr
  ganz, wenn sonst nichts offen ist — bewusst in Kauf genommen, Sichtbarkeit war
  wichtiger. `fetchUpcomingPrograms` in `lib/queries.ts`.

### Welle 2 — Bühnenwert *(das, was WhatsApp nie können wird)*

- [ ] **Chord-Sheet-Druck**
  Die Druckansicht zeigt heute nur Metadaten. Der eigentliche Wert — Lyrics und Akkorde —
  ist nirgends druckbar. Zwei Ausgaben: pro Song und für eine ganze Setliste (Seitenumbruch
  je Song, `break-inside: avoid`, Tabellenkopf wiederholen, optional transponiert).

- [x] **Bühnenmodus** — *erledigt 27.07.2026. Entwurf:
  [docs/superpowers/specs/2026-07-27-buehnenmodus-design.md](docs/superpowers/specs/2026-07-27-buehnenmodus-design.md)*
  Vollbild-Ansicht einer Setliste (`/setlisten/[id]/buehne`), die die Elemente **1:1 als
  Seitenfolge** abbildet — Songs, Set-Überschriften und Pausen. Blättern per **Wischen und
  Pfeiltasten/Leertaste**, **Wake Lock** (Bildschirm bleibt an, erneuert bei Tab-Rückkehr).
  Je Song standardmäßig die **Noten des eigenen Instruments** (aus dem Profil), umschaltbar
  auf andere Instrumente oder **Lyrics/Akkorde**; die Wahl „klebt" über die Songs. PDFs
  eingebettet mit iOS-Fallback („in neuem Tab öffnen"). **Metronom fix eingeblendet**, auf die
  Song-BPM vorbelegt; **Transponieren** (flüchtig) und **Schriftgröße** in einer wegblendbaren
  Werkzeugleiste. Pausen-Seite mit **Countdown** (startet auf Tipp, zählt über null ins Rote)
  und „Weiter mit …". Metronom-Scheduler in den Hook `useMetronome` ausgelagert (vom
  bestehenden Widget mitgenutzt). Rein lesend, kein Schema-Eingriff.
  Dazu ein Umschalter **„Voll ⇄ Notenpult"**: die Minimal-Ansicht für Mitglieder mit
  physischen Noten zeigt den aktuellen Ablaufpunkt groß (Titel, Tonart/Capo/Tempo, Notiz +
  Metronom bzw. Pausen-Countdown) plus die **nächsten zwei Elemente** als Vorschau; pro Gerät
  gemerkt. Reine Logik `lib/stage.ts` mit Tests.

- [x] **Sets & Pausen in Setlisten** — *erledigt 26.07.2026. Entwurf:
  [docs/superpowers/specs/2026-07-26-sets-und-pausen-design.md](docs/superpowers/specs/2026-07-26-sets-und-pausen-design.md)*
  Benannte **Set-Überschriften** und **Pausen** (Dauer + optionales Label) als eigene
  Element-Typen in einer geordneten Liste (`kind` in `setlist_items`, `songId` nullable).
  Zwischensummen je Set, Song-Nummern je Set neu, Fuß mit **Musik / Pausen / Gesamt** und
  **Zielzeit-Abgleich** (`targetSeconds` an der Setliste, Musik + Pausen gegen die gebuchte
  Spielzeit, Ampel). Editor (Drag&Drop über alle Typen) und Druckansicht bilden es ab.
  Reine Logik `lib/setlist-structure.ts` mit 10 Tests. Migration (Tabellen-Rebuild) gegen
  eine Kopie der echten DB verifiziert — kein Datenverlust.

- [x] **Gig-Logistik** — *erledigt 26.07.2026. Entwurf:
  [docs/superpowers/specs/2026-07-26-gig-logistik-design.md](docs/superpowers/specs/2026-07-26-gig-logistik-design.md)*
  Acht Felder nur bei Gigs: `startTime` = **Load-in** (Anker für Kalender & Erinnerung),
  dazu **Soundcheck** und **Auftritt** als Zusatzzeiten, **Ansprechpartner + Telefon**
  (auf der Detailseite als `tel:`-Link antippbar), **Gage** als Zahl (`real`, summierbar)
  plus **Verpflegung & Extras**, **Anfahrt/Parken** und **Backline/Technik** als Freitext.
  Logistik-Karte zuoberst auf der Termin-Detailseite (nur befüllte Zeilen). Geänderte
  Soundcheck-/Auftrittszeit löst die „Band benachrichtigen"-Mail aus (Gage/Kontakt/Anfahrt/
  Backline bewusst nicht). Der ICS-Feed bekommt bei Gigs einen Logistik-Block in der
  `DESCRIPTION` und `DTEND` bis Auftritt + 2 h. Nebenbei alle Labels im Terminformular mit
  `htmlFor`/`id` (Teil von „Konsistenz & Kleinkram" F1). Neue Tests für `describeEventChanges`,
  `buildIcs` und `formatFee`.

### Welle 3 — Gedächtnis & Komfort

- [x] **Repertoire-Gedächtnis + Rückverweise auf der Songseite** — *erledigt 09.08.2026.
  Entwurf: [docs/superpowers/specs/2026-08-09-welle3-batch-design.md](docs/superpowers/specs/2026-08-09-welle3-batch-design.md)*
  Neue Karte „Wo kommt der Song vor?" auf der Songseite: „zuletzt geprobt am …",
  „zuletzt gespielt am …" (je aus vergangenen `event_songs`-Terminen, getrennt nach
  Proben/Gigs) sowie die Listen der Setlisten und Proben-/Gig-Agenden, in denen der Song
  vorkommt (Links zu Setliste/Termin). Gemeinsame Query `fetchSongUsage`, weil
  Repertoire-Gedächtnis und Rückverweise dieselben zwei Verknüpfungstabellen lesen. In der
  Songliste neue Sortierung „Am längsten nicht gespielt" (zählt Proben *und* Gigs
  zusammen). Kein Schema-Eingriff.
- [x] **Anwesenheits-Statistik** über alle Proben (wer war wie oft da) — *erledigt
  10.08.2026.* Neue Karte auf `/mitglieder`, für alle Rollen sichtbar: je aktives
  Mitglied Zu-/Absagen/Vielleicht aus allen vergangenen Proben (keine Gigs) sowie
  eine Quote (Zusagen ⁄ (Zusagen+Absagen) — „Vielleicht" und offene Rückmeldungen
  zählen nicht mit, „–" ohne jede Rückmeldung). `fetchAttendanceStats` in
  `lib/queries.ts`, reine Prozent-Funktion in `lib/attendance.ts`.
- [x] **Mitglieder-Seite aufgeräumt** — *erledigt 21.08.2026.* `/mitglieder` folgt jetzt
  demselben Muster wie Songs/Equipment statt alles in eine Seite zu stopfen: die Liste
  ist ein `grid gap-8 lg:grid-cols-[1fr_360px]` (links schlanke Karten mit „Bearbeiten"-Link,
  rechts die Anwesenheits-Statistik als Sticky-Card). Anlegen läuft über `/mitglieder/neu`
  (Direktanlage *und* Einladungslink an einem Ort), Bearbeiten über
  `/mitglieder/[id]/bearbeiten` — ein Admin-Panel im Profil-Stil mit Stammdaten +
  Benachrichtigungs-Matrix, Passwort setzen sowie Rolle geben/entziehen und „aus Band
  entfernen" (die zerstörenden Aktionen sind aus der Liste in die Detailseite gewandert).
  Der SMTP-Test ist raus in einen neuen Admin-Bereich `/einstellungen` (Zahnrad im
  Menü-Popup, nur Admins), offen für weitere Einstellungen. Neue `bandId`-gescopte Query
  `fetchBandMemberAdmin`; die frühere Inline-`MemberRow` weicht `MemberEditPanel`.
- [x] **Browser-Audio-Aufnahme** (MediaRecorder) — *erledigt 11.08.2026. Entwurf:
  [docs/superpowers/specs/2026-08-11-browser-audio-aufnahme-design.md](docs/superpowers/specs/2026-08-11-browser-audio-aufnahme-design.md)*
  Proberaum-Mitschnitt direkt am Song statt Datei-Transfer vom Handy: Overlay
  (`components/audio-recorder.tsx`, `fixed inset-0`-Muster wie im Bühnenmodus) mit
  Aufnehmen → Vorhören+Benennen (Vorschlag „Songtitel JJJJ-MM-TT HH:MM") → Speichern/Verwerfen.
  Der Download bekommt über `app/api/files/[id]/route.ts` immer die passende Dateiendung, auch
  wenn `originalName` (bei Aufnahmen der frei vergebene Name statt eines Datei-Input-Namens)
  selbst keine trägt.
  Rohes Browser-Format (WebM/Opus oder MP4/AAC, je nach Browser) wird serverseitig per
  **ffmpeg** (`lib/audio-transcode.ts`, `execFile`) immer echt nach **OGG/Opus** transkodiert,
  bewusst kein Remux-Sonderfall — garantiert eine vorhersagbare Zielgröße unabhängig davon, ob
  der Browser `audioBitsPerSecond` beachtet (Safari tut das teils nicht). Niedrige Ziel-Bitrate
  (48 kbps, `RECORDING_BITRATE_KBPS`) statt Limit-Erhöhung, damit auch mehrstündige Aufnahmen
  unter dem bestehenden 60-MB-Server-Action-Limit bleiben, dazu ein 3h-Sicherheits-Auto-Stopp.
  Aufnahmen sind in der bestehenden `attachments`-Tabelle (`source`-Spalte) als solche markiert
  und mit Mikro-Icon von normalen Uploads unterschieden. Vorerst nur auf der Songseite; die
  Server Action (`lib/actions/recordings.ts`) ist so geschnitten, dass ein späterer
  Gig-Mitschnitt an Terminen/Setlisten denselben Kern wiederverwenden könnte.
- [x] **Mitgliederverzeichnis für alle** — *erledigt 09.08.2026.* `/mitglieder` zeigt
  Nicht-Admins jetzt eine schlichte Liste der aktiven Mitglieder (Name, Instrument,
  E-Mail als `mailto:`-Link), Admins weiterhin die volle Verwaltung. Nav-Link für alle
  Rollen sichtbar.
- [x] **Termine-Suche statt „Globale Suche"** — *erledigt 10.08.2026. Entwurf:
  [docs/superpowers/specs/2026-08-10-welle3-rest-design.md](docs/superpowers/specs/2026-08-10-welle3-rest-design.md)*
  Eine echte bandübergreifende Suche über Songs/Setlisten/Termine wurde bewusst
  verworfen — bei dieser Bandgröße (50–300 Songs, fünf flache Nav-Punkte) zu wenig
  Mehrwert für den Aufwand, zumal das Dashboard das Aktuelle schon vorne zeigt.
  Stattdessen Parität hergestellt: `/termine` hat jetzt dieselbe `q`-Parameter-Suche
  wie Songs/Setlisten (Titel + Ort, Substring, case-insensitive), inklusive Erhalt
  der Suche beim Umschalten „Vergangene Termine".
- [x] **Serien-Termine gesammelt bearbeiten** (z.B. Uhrzeit der ganzen Serie ändern)
  — *erledigt 10.08.2026.* Neue Seite `/termine/[id]/serie-bearbeiten`: Uhrzeit, Ort
  und Notizen für **alle kommenden** Termine einer Serie auf einmal ändern —
  vergangene Termine der Serie bleiben unangetastet (`date >= heute`, JS-berechnet,
  wie bei den anderen Zeitzonen-sensiblen Stellen im Projekt). Eine gesammelte
  Benachrichtigungs-Mail statt einer pro Termin, `describeEventChanges`
  wiederverwendet. Titel/Datum bleiben bewusst Sache des Einzeltermins.
- [x] **Dubletten-Warnung** beim Songvorschlag — *erledigt 09.08.2026.* Beim Tippen des
  Titels (nur beim Anlegen) erscheint bei Treffern eine Warnbox mit Links zu ähnlichen,
  bestehenden Songs; Absenden erst nach angehakter „Trotzdem anlegen"-Checkbox. Reine
  Matching-Funktion `matchesDuplicateTitle` in `lib/matching.ts`, getestet.
- [x] Capo-Rechner in der Lyrics-Ansicht — *erledigt 10.08.2026.* Capo-Auswahl
  (0–7) in der Transponieren-Werkzeugleiste (Songseite) und im Bühnenmodus, zeigt
  die zu greifenden Akkorde bei gewähltem Capo-Bund — dieselbe Transpositionslogik
  aus `lib/chords.ts`, nur mit umgekehrtem Vorzeichen (`capoShapeLyrics`/
  `capoShapeKey`). Opt-in per Button (kein automatisches Umschalten beim Laden),
  Speichern-Button im Capo-Modus ausgeblendet, damit nie gegriffene statt
  klingender Akkorde als neue Song-Wahrheit gespeichert werden. Absichtlich nur
  der Rechner, keine Fretboard-Grafiken — Architektur (`useCapoOffset`-Hook,
  eigene Chord-Utility-Schicht) hält eine spätere Diagramm-Ergänzung additiv.
- [ ] Akkord-Diagramme in der Lyrics-Ansicht (zurückgestellt — Erweiterungspunkt
  im Capo-Rechner-Entwurf vorbereitet, siehe
  [docs/superpowers/specs/2026-08-10-welle3-rest-design.md](docs/superpowers/specs/2026-08-10-welle3-rest-design.md))
- [x] **Equipment-Verwaltung** — *erledigt 19.08.2026. Entwurf:
  [docs/superpowers/specs/2026-08-19-equipment-design.md](docs/superpowers/specs/2026-08-19-equipment-design.md)*
  Bereich für allgemeines Band-Equipment: Stammdaten (Kategorie, Anschaffungsdatum/-kosten,
  Standort, Zustand, Notizen), Kostenbeteiligung einzelner Mitglieder mit frei eintragbaren
  Beträgen + Vermerk, Foto-Upload (auch direkt per Smartphone-Kamera) und Rechnungs-Upload je
  Gerät. Liste aller Geräte mit Detailansicht inkl. Beteiligungsübersicht. Eigene
  `equipment_attachments`-Tabelle parallel zu den Song-Anhängen, ins bestehende
  Papierkorb-System integriert.

### Welle 4 — Mandantenfähigkeit

> **Warum:** BandMate läuft heute als eine Installation pro Band. Ingo will mehrere Bands auf
> derselben Installation betreiben können — jede mit eigenen Songs, Setlisten, Terminen und
> Mitgliedern, ohne dass sie sich gegenseitig sehen. Dafür braucht es eine Ebene über den
> Bands: einen Super-Admin, der Bands und User verwaltet, aber keine Bandinhalte sieht.
>
> **Entwurf abgestimmt 09.08.2026:**
> [docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md](docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md)
> — gemeinsame DB mit `band_id` statt eigener Datei je Band (globale User-Identität über
> mehrere Bands hinweg), eine Domain mit Band-Wechsel im Profilmenü, halb-offen zum Start
> (nur der Super-Admin legt neue Bands samt erstem Band-Admin an).

*Umgesetzt 21.08.2026. Revidierter Entwurf (Abgleich mit Equipment/Floating-Nav + finale
Entscheidungen):*
[docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md](docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md)

- [x] **Datenmodell** — neue Tabellen `bands`, `band_members` (Rolle **und Instrument** pro
  Band), `invites`; `band_id` auf `songs`/`setlists`/`events`/`equipment`; neues
  `users.isSuperAdmin`. `users.role`/`users.instrument` bleiben vorerst als deprecated
  Backfill-Quelle stehen (Drop als spätere Cleanup-Migration). Idempotenter
  Datenmigrations-Backfill im DB-Bootstrap (`ensureTenancyBackfill`) macht Altbestände zu
  „Meine Band" — gegen eine Kopie der echten Daten geprüft.
- [x] **Auth & Session** — `activeBandId` in der Session (pro Request aufgelöst, nur beim
  expliziten Wechsel persistiert — kein Cookie-Schreiben beim Rendern), Guards
  `requireBandContext`/`requireBandAdmin`/`requireSuperAdmin`, `fetchMemberships`.
- [x] **Band-Scoping** — alle Lese-Queries und Inhaltsseiten filtern nach `bandId`; alle
  Schreib-Actions setzen `bandId` bzw. verifizieren die Bandzugehörigkeit (fremde IDs =
  No-Op). Datei-Downloads gegen alle Bänder des Users geprüft. „Bandmitglied" läuft überall
  über `band_members` statt `users.active` (neuer Helper `fetchBandMembers`).
- [x] **Super-Admin-Oberfläche** — eigene Route-Group `/verwaltung` (Bands anlegen + ersten
  Band-Admin, Nutzerliste mit Bandzugehörigkeiten, global sperren), eigenes Layout ohne
  Band-Nav, keine Bandinhalte. Reines Super-Admin-Konto (nie Bandmitglied), Erstanlage per
  `npm run superadmin`.
- [x] **Band-Wechsel** für Mehrfach-Mitglieder über das AppMenu (Bandname + „Band wechseln"
  → `/band-waehlen`), plus `/keine-band` für Konten ohne aktive Band.
- [x] **Einladungslink** (`/einladung/[token]`, 7 Tage, einmalig) — drei Zweige: eingeloggt
  beitreten, bekanntes Konto (erst anmelden), neues Konto (Name+Passwort). Band-Admin und
  Super-Admin erzeugen Links; Login mit sicherem `?next`.
- [x] **ICS-Feed-Token bandbezogen** — `bands.calendarToken` (gespeicherter Zufallswert)
  statt global aus `SESSION_SECRET`; die Route liefert nur die Termine der Token-Band
  (fremder/ungültiger Token → 404). Behebt das frühere Datenleck.
- [x] **`notifyBand()` band-bewusst** — Empfänger über `band_members` der Band; Reminder-
  und Digest-Dispatcher lösen Empfänger und Inhalte pro Band auf. Benachrichtigungs-
  Einstellungen bleiben personenbezogen (kein `band_id` auf den Notification-Tabellen).
- [x] **Scoping-Sicherheitsnetz** — `tests/tenancy-scoping.test.ts` seedet zwei Bands und
  prüft für jede Lesefunktion strikte Beschränkung auf die Band; 210 Tests grün.

**Zurückgestellt (siehe „Später"):** öffentliches Self-Service-Signup; Drop der deprecated
`users.role`/`users.instrument`-Spalten als eigene Cleanup-Migration.

### Welle 5 — Marktreife & Öffnung

> **Warum:** Aus der [Markt-Analyse August 2026](docs/markt-analyse-2026-08.md) (DACH-Fokus):
> Feature-seitig spielt BandMate vorne mit, aber der Markt ist besetzt, mobil-nativ und
> preissensibel (DACH-Preise clustern bei 1,40–3 €/Band/Monat). Der einzige *unbesetzte*
> Claim ist **self-hosted & datensouverän** — kein Wettbewerber (BANDZONE, BandBook, Bandbee,
> BandHelper) ist self-hostbar. Empfehlung: **Open Source ernst nehmen, Tür zu „Open Core /
> Managed Hosting" offen lassen.**
>
> Die ersten drei Punkte sind das **No-Regret-Bündel**: Sie helfen dem Open-Source- *und*
> einem späteren Hosting-Weg, also muss die SaaS-vs-OSS-Frage dafür **nicht** entschieden
> sein. Punkt 4 ist der stärkste einzelne DACH-Differenzierer. Bewusst **nicht** auf dem
> kritischen Pfad (Adoption entscheidet sich an 1–3): native Mobile-App und Web-Push; Self-
> Signup und SQLite→MariaDB gehören zum Open-Core-Zweig und stehen bereits unter „Später".

- [x] **Docker-Compose** — *erledigt 12.12.2026. Entwurf:
  [docs/superpowers/specs/2026-12-11-docker-compose-design.md](docs/superpowers/specs/2026-12-11-docker-compose-design.md)*
  Ein Multi-Stage-Image (`Dockerfile`, Node 22, komplettes `node_modules` inkl. `tsx`) und
  `docker-compose.yml` mit drei Services: `app` (`next start`, nur auf `127.0.0.1:3000`),
  `cron` (Minutenschleife `scripts/docker-cron.sh` um das unveränderte `scripts/cron.sh`,
  startet erst nach gesunder App → keine parallele Erst-Migration) und optional `caddy`
  (Profil `https`, automatisches Zertifikat, setzt `X-Real-IP`). Volumes `bandmate-data` und
  `bandmate-backups`; `DATA_DIR`/`BACKUP_DIR` im Container fest verdrahtet. Neuer öffentlicher
  `/api/health` (nur `{ ok }`) als Healthcheck. Nebenbei behoben: `next build` auf einer
  frischen DB scheiterte sporadisch mit `SQLITE_BUSY` beim WAL-Umschalten (Retry in
  `openSqlite()`). Der PM2-Weg bleibt unverändert. Anleitung: README „Docker"
- [x] **i18n (DE/EN)** — *erledigt 13.12.2026. Entwurf:
  [docs/superpowers/specs/2026-12-13-i18n-design.md](docs/superpowers/specs/2026-12-13-i18n-design.md)*
  Gesamte UI auf Deutsch und Englisch, typisiertes Wörterbuch (`lib/i18n/<code>/`, `tsc` zeigt
  fehlende Schlüssel), echte Singular-/Plural-Formen. Sprache pro Person (Profil, Super-Admin),
  Instanz-Standard `DEFAULT_LOCALE`; Login/Einladung folgen der Browsersprache. Mails, Push,
  Digest und Erinnerungen in der Sprache der Empfänger:innen. Eigene 404-/Fehlerseite;
  `npm run i18n:check` gegen hartkodierte Texte. Neue Sprache beitragen: README „Sprache". Die
  deutschen Routen bleiben bewusst.
- [ ] **Contribution-Reife** — die README lädt schon auf Englisch zu Beiträgen ein, das
  Projekt ist aber nicht dafür gerüstet. Nachziehen: englisches README (bzw. zweisprachig),
  `CONTRIBUTING.md` (Setup, Konventionen aus AGENTS.md, Migrations-Stolperfallen), aktuelle
  Screenshots/Demo-Hinweis, ein paar „good first issue"-Aufgaben und Lizenz-Klarheit.
  Voraussetzung dafür ist praktisch Docker-Compose (schneller Einstieg).
- [ ] **GEMA-Export** — Setlist in einem GEMA-kompatiblen Format exportieren (Titel,
  Interpret/Urheber, Dauer je Song), das direkt in die GEMA-Meldung übernommen werden kann.
  Schließt die auffälligste inhaltliche Lücke gegenüber BANDZONE; für DACH-Bands mit
  gemeldeten Auftritten das stärkste einzelne Feature. Datenbasis größtenteils vorhanden
  (Song-Stammdaten + Setlisten-Struktur); vor Umsetzung das genaue GEMA-Zielformat klären.

### Härtung aus dem Audit November 2026

Befunde mit Fundstellen: [docs/audit-2026-11.md](docs/audit-2026-11.md). Patch-Punkte
(Next-Update, Secret-Pflicht, Einladungen, `NODE_BIN_DIR`, Doku) *erledigt 12.11.2026*.

- [x] nodemailer 9 → 10 (mehrere Advisories, Major-Update) — A2 · *erledigt 12.11.2026*: 10.5.0, bringt eigene
  Typen mit (`@types/nodemailer` entfernt)
- [x] Session-Widerruf nach Passwort-Reset/-Änderung (`users.sessionVersion`) — A6 · *erledigt 12.11.2026*:
  zentral über `setPassword()` in `lib/auth.ts`; wer sein eigenes Passwort ändert, bleibt auf
  dem aktuellen Gerät angemeldet, alle anderen Sessions fliegen raus
- [x] Login-/Reset-Rate-Limit — *erledigt 12.11.2026*: `lib/rate-limit.ts` (im Speicher, reicht für den
  einen PM2-Prozess). Login: 10 Fehlversuche pro Adresse / 30 pro IP in 15 min. Passwort
  vergessen: 3 pro Adresse / 10 pro IP pro Stunde, Antwort bleibt neutral
- [x] Indizes auf Fremdschlüssel (`band_id`, `song_id`, `setlist_id`, `event_id` …) — C1 ·
  *erledigt 12.11.2026*: 16 Indizes, Migration `0013`
- [ ] `deploy.sh`: `npm ci` statt `npm install`; Build ohne die laufende Instanz zu stören — B1/B2
- [ ] Kleinkram: ~~Enum-Argumente der Actions validieren, Links nur `http(s)`, Security-Header~~
  (*erledigt 11.12.2026, siehe Sicherheits-Audit Dezember*), `requireBandContext` per `cache()`, `reorderSetlist` in Transaktion, eigene
  `error.tsx`/`not-found.tsx`, Cron holt verpasste Aufgaben nach — A7–A9, B5, C2, C3, C5

### Sicherheits-Audit Dezember 2026

Befunde mit Fundstellen und Server-Prüfschritten: [docs/audit-2026-12.md](docs/audit-2026-12.md).

- [x] Open Redirect beim Login (`/\evil.com`) — S1 · *erledigt 11.12.2026*: `safeNextPath()`
- [x] Next nur auf `127.0.0.1` (`-H` in `ecosystem.config.js`) — S2 · *erledigt 11.12.2026*
- [x] Security-Header + CSP mit Nonce (`next.config.ts`, `proxy.ts`), Sandbox-Header für Uploads
  — S3/S4, war A9 · *erledigt 11.12.2026*
- [x] Enum-/Wert-Prüfung in Server Actions (Votes, Status, Rollen, Anwesenheit) — S5, war A7 ·
  *erledigt 11.12.2026*
- [x] Login-Timing, Rate-Limit aufs aktuelle Passwort, Reset-Token gehasht, Links nur `http(s)`,
  `/api/version` nur angemeldet — S6–S11, war A8/A10 · *erledigt 11.12.2026*
- [ ] **Zwei-Faktor-Login (TOTP)** für Super-Admin und Band-Admins, mit Recovery-Codes — O1
- [ ] Längenlimits für Freitextfelder (Body-Limit 60 MB gilt für alle Actions) — O2
- [ ] Magic-Byte-Prüfung bei Uploads — O3

### Laufend — Konsistenz & Kleinkram

Kein eigenes Release; wird mitgenommen, wenn die betroffene Datei ohnehin angefasst wird.
Vollständige Liste mit Fundstellen in [docs/review-2026-07.md](docs/review-2026-07.md), Abschnitt 1.

- [x] `htmlFor`/`id` an allen Formular-Labels — *erledigt 07.08.2026: letzte 21 Fundstellen
  in `event-forms.tsx`, `setlist-forms.tsx`, `song-form.tsx` und `member-admin.tsx`
  nachgezogen (Letzteres mit Mitglieds-ID im `id`, da das Formular pro Zeile wiederholt
  wird). Die reinen Gruppen-Überschriften (Links-Sektion) sind jetzt `<h3>` statt `<label>`,
  wie es das Projekt bei „Benachrichtigungen" schon vormacht.*
- [x] Einheitliche Speicher-Rückmeldung — *erledigt 07.08.2026: Kommentar-Absenden zeigt
  jetzt „Kommentar gesendet." (`lib/actions/interactions.ts`); die Onblur-Autospeicher ohne
  eigenen Button (RSVP-Kommentar, Setlisten-Notiz/Set-Name/Pausenfelder) blenden kurz
  „✓ gespeichert" ein (`useSavedHint`/`SavedHint` in `components/form.tsx`). Redirect-Formulare
  (Song/Termin/Setliste anlegen/bearbeiten) bleiben als eigenes, bewusstes Muster bestehen.*
- [x] Upload-Fehler beim Song-Anlegen nicht mehr verschlucken — *erledigt 07.08.2026:
  `lib/actions/songs.ts` reicht einen Fehlschlag als `?upload_error=1` an die Detailseite
  durch, die daraus einen Hinweis-Banner zeigt statt nur `console.error`*
- [x] RSVP-Kommentar ohne Statusklick geht verloren — *erledigt 07.08.2026:
  `components/attendance.tsx` sperrt das Kommentarfeld, bis eine Zu-/Absage gewählt ist
  (Platzhalter „Erst zu-/absagen, dann kommentieren"), statt den Text beim Blur stillschweigend
  zu verwerfen*
- [x] Einheitliche Position für „Löschen" — *erledigt 07.08.2026: bei Song, Setliste und
  Termin jetzt einheitlich im Kopf neben „Bearbeiten" (`components/song-actions.tsx` in
  `DeleteSongButton` von den Status-Buttons getrennt, `DeleteEventButtons` vom Seitenende
  nach oben verschoben; Setliste war dort schon)*
- [x] Bestätigungsdialoge vereinheitlichen — *erledigt 07.08.2026: Admin-Rechte **vergeben**
  fragt jetzt nach („Admin entz." bleibt wie das Deaktivieren-Muster ohne Rückfrage die
  ungefährliche Richtung), `components/member-admin.tsx`. Song/Setliste/Termin/Datei/
  Kommentar-Löschen hatten schon Rückfragen. Song/Agenda aus Setliste bzw. Probe-Agenda
  entfernen bewusst ohne Rückfrage gelassen — ein Klick zum Wiederherstellen über die
  Dropdown-Auswahl, anders als bei den harten Löschvorgängen.*
- [x] Ikonografie: Emoji/Unicode durch das SVG-Set aus `components/icons.tsx` ersetzen —
  *erledigt 07.08.2026: die 12 im Review gelisteten Symbole (🖨 ⧉ ⠿ 𝄞 ♫ 💬 ↻ ✎ ✕ 👍 👎)
  über 15 Dateien ersetzt, `components/icons.tsx` um `IconEdit/IconPrint/IconCopy/IconClose/
  IconThumbsUp/IconThumbsDown/IconMusicNote/IconSheet/IconComment/IconGrip/IconExpand`
  ergänzt. Bewusst ausgenommen: ✓/✗/? (Zu-/Absage-Symbole aus `ATTENDANCE_STATUS`,
  Zähler-Häkchen) sowie ▶/■ (Metronom/Bühnenmodus-Transportsymbole) — beide standen nicht
  auf der Review-Liste, sind universell lesbar und ✓/✗ hängen an einer zentralen
  Konstante mit vielen Verwendungsstellen; eigener Punkt bei Bedarf.*
- [x] „Leg **rechts** die erste an!" stimmt mobil nicht — *erledigt 26.07.2026: Anlegen
  bei Terminen und Setlisten jetzt über „+ Neuer …" auf eigener Seite (`/termine/neu`,
  `/setlisten/neu`), Bearbeiten analog auf `/…/[id]/bearbeiten`, Detailseiten schlank*
- [x] Singular/Plural („1 Songs") — *bereits erledigt (vermutlich im Zuge von 1.12.0),
  verifiziert 07.08.2026 in `components/setlist-editor.tsx`*
- [x] Setlisten-Liste: Suche/Sortierung, Trennung vergangen/kommend — *erledigt 26.07.2026*
- [x] Termine: „Vergangene ausblenden"-Weg zurück — *erledigt 26.07.2026*
- [x] `readyCount` zählt deaktivierte Mitglieder mit — *erledigt 07.08.2026: Subquery in
  `lib/queries.ts` und `app/(app)/termine/[id]/page.tsx` joint jetzt gegen `users.active`,
  wie es `memberCount` bereits tat*
- [x] Dashboard verlinkt Setlisten nirgends — *erledigt 07.08.2026: neue Sidebar-Sektion
  „Setlisten" mit den nächsten anstehenden (Vorbild „Nächste Termine")*
- [ ] Hilfe-Seite auf aktuellen Stand bringen — *Stand 07.08.2026: Passwort-Reset steht
  inzwischen drin, es fehlen aber weiterhin Mitgliederverwaltung, Bühnenmodus, Sets & Pausen,
  Gig-Logistik und die Benachrichtigungs-Einstellungen aus Welle 1/2*

### Später / bei Bedarf

- [ ] **Warnung bei ungespeicherten Formular-Änderungen** *(Idee, Stand 24.08.2026)*
  Beim Anlegen und Bearbeiten (Song, Termin, Setliste, Equipment, Mitglied, Profil) gehen
  alle Eingaben verloren, wenn jemand zurück navigiert, einen anderen Menüpunkt anklickt oder
  den Tab schließt, **ohne vorher zu speichern**. Schutz: Sobald ein Formular „dirty" ist
  (verändert gegenüber dem Ausgangszustand), beim Verlassen nachfragen — „Es gibt
  ungespeicherte Änderungen." mit „Speichern" / „Verwerfen" / „Abbrechen".
  Technik, zwei getrennte Fälle: (a) **In-App-Navigation** (interne Links, „Zurück"-Button
  im UI) über einen gemeinsamen Hook/Provider abfangen und den echten Bestätigungsdialog mit
  allen drei Optionen zeigen — der App Router hat keinen eingebauten Route-Guard, das muss
  selbst gebaut werden (Klicks/`router`-Aufrufe abfangen). (b) **Tab schließen / Reload /
  Browser-Zurück** nur über `beforeunload` — dort erlaubt der Browser aber **kein** eigenes
  „Speichern", nur den generischen „Seite verlassen?"-Dialog; das „Speichern"-Angebot gilt
  also nur für Fall (a). Dirty-Tracking am besten zentral (ein `useUnsavedChanges`-Hook +
  Form-Wrapper), damit alle Formulare es einheitlich bekommen. Hauptziel sind die
  Redirect-Formulare (anlegen/bearbeiten); die Onblur-Autospeicher-Felder (RSVP-Kommentar,
  Setlisten-Notiz/Set-Name/Pausenfelder) sind bereits geschützt und brauchen es nicht.
- [ ] **Song-Autovervollständigung aus Musik-Diensten** *(Konzept, Stand 26.08.2026)*
  Beim Anlegen eines Songs (Titel tippen) im Hintergrund passende Treffer inkl. Interpret
  (und Cover) vorschlagen; ein Klick füllt Titel, Interpret, Tempo (BPM), Tonart und Dauer
  vor. Marktstärkung: reduziert die Tipparbeit und ist ein sichtbarer Komfort-Vorteil.
  **Anknüpfung:** Die Dubletten-Warnung reagiert bereits beim Titel-Tippen (nur beim Anlegen,
  `lib/matching.ts`) — dieselbe Stelle kann die Suche auslösen (Debounce).

  Umsetzung **gestuft** (Recherche 26.08.2026 — die Musik-API-Landschaft hat sich stark
  verändert: Spotifys Audio-Features-Endpoint mit Tempo/Tonart ist seit Nov 2024 abgekündigt
  und für neue Apps tot):
  - **Stufe 1 — Zero-Config (kein API-Key, keine Anmeldung):**
    [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) für die kanonische Suche
    (Titel, Interpret, Dauer; offene CC0-Daten, unbedenklich) + [Deezer](https://developers.deezer.com/api)
    für **BPM** (aus dem Track-Detail) und Cover (Such-Endpoint ohne Key/Auth). Deckt Titel,
    Interpret, Dauer, Tempo ab — Tonart füllt der User selbst.
  - **Stufe 2 — optional, per Konfiguration (Tonart):** [GetSongBPM](https://getsongbpm.com/api)
    liefert **Tonart + BPM + Taktart**, verlangt aber einen (kostenlosen) **API-Key je
    Installation** und einen **Pflicht-Backlink** auf getsongbpm.com (sonst Sperre). Nur
    aktiv, wenn ein Key in der `.env` gesetzt ist; dann den Backlink sichtbar einblenden
    (z.B. `/hilfe` oder Footer). So bleibt der Standard zero-config, Tonart ist opt-in.

  **Technik/Stolperfallen:** Server-seitiger Proxy (Route Handler wie bei den Datei-Downloads)
  — wegen CORS, Rate-Limits, Caching und um einen etwaigen Key nicht ins Frontend zu geben.
  MusicBrainz verlangt einen aussagekräftigen `User-Agent` und erlaubt ~1 Req/s → Debounce +
  Ergebnis-Cache. Alles muss **graceful degradieren**: fällt ein Dienst aus, bleibt die
  manuelle Eingabe unverändert nutzbar. Übernommene Werte sind ein **Startwert** (Originalaufnahme)
  und werden nur vorbefüllt, nie erzwungen — die Band transponiert/ändert Tempo. Capo/Notizen
  bleiben manuell. **ToS beachten:** MusicBrainz unkritisch (CC0); Deezers kommerzielle
  Nutzungsbedingungen vor einem gehosteten Angebot (Open-Core-Zweig) prüfen.
- [ ] **Umstieg SQLite → MariaDB** — *bewusst zurückgestellt, Stand 09.08.2026.* Kein
  Datenmengen-Thema, sondern ein Prozess-Thema: BandMate läuft heute deshalb als **eine
  einzige** PM2-Instanz im Fork-Modus (`ecosystem.config.js`: „mehrere Instanzen /
  Cluster-Modus würden zu Sperr-/Schreibkonflikten führen"), weil `better-sqlite3` nur einen
  Schreiber gleichzeitig verträgt. Für die in Welle 4 geplante halb-offene
  Mandantenfähigkeit (Super-Admin legt Bands von Hand an, überschaubare Mitgliederzahl je
  Band) reicht WAL-SQLite weiterhin aus. Sinnvoller Zeitpunkt für den Wechsel: sobald
  mehrere App-Prozesse/Server gleichzeitig laufen sollen (Cluster-Modus, Zero-Downtime-
  Deploys, mehrere Server hinter einem Load Balancer), Self-Signup real geöffnet wird und
  die Band-/User-Zahl über „von Hand überschaubar" hinauswächst, oder spürbare
  Schreib-Verzögerungen unter gleichzeitiger Last auftreten (bisher keiner der drei Fälle
  gegeben). Kein kleiner Schnitt: `lib/db/schema.ts` müsste auf `mysql-core` umgeschrieben
  werden, die raw-SQL-Subqueries in `lib/queries.ts` (AGENTS.md-Stolperfalle mit der
  Spalten-Qualifizierung) verhalten sich anders, und das komplette Backup/Restore-System
  (`scripts/backup.sh`, SQLite-Online-Backup-API) müsste neu gebaut werden.
- [x] **Web-Push-Benachrichtigungen** — *erledigt 25.11.2026*, siehe „Mitglieder & System".
  Anlass war unzuverlässiger Mailversand. Die iOS-Einschränkung (nur installierte App) und
  die nicht erneut erfragbare Berechtigung bleiben; dagegen helfen die Hinweise im Profil
  und der Mail-Rückfall. Die reservierte `channel`-Spalte wurde dafür nicht gebraucht:
  Der Kanal steht pro Person in `users.notify_channel`.
- [x] Login-Rate-Limit + Rate-Limit auf „Passwort vergessen" — *erledigt 12.11.2026*, siehe „Härtung aus dem Audit"
- [ ] Pro-Mitglied-Token für den ICS-Feed statt eines gemeinsamen (Welle 4 machte das Token
  band-bezogen — `bands.calendarToken` —, aber alle Mitglieder einer Band teilen es sich;
  einzeln widerrufen geht nur durch Rotieren des Band-Tokens, was allen den Feed bricht)
- [ ] Uploads streamen statt komplett in den RAM zu lesen (`lib/files.ts:52`)
- [ ] Speicherplatz-Übersicht der Uploads
- [ ] Health-Check / Monitoring (heute merkt niemand, wenn SMTP oder der Prozess ausfällt) —
  *Grundlage seit 12.12.2026 (v2.5.0): `/api/health` (ohne Login, prüft die DB); fehlt noch: externer
  Monitor, SMTP-Prüfung*
- [ ] **Equipment: weitere Ideen** *(zurückgestellt, Stand 20.08.2026 — Grundfunktion steht,
  das hier sind Ausbaustufen)*
  Schneller Zustands-Wechsel direkt auf der Detailseite (z.B. „→ Verliehen"/„→ Defekt")
  ohne Umweg über Bearbeiten, analog `SongStatusActions` bei Songs. Sortierung in der Liste
  (Name/Anschaffungsdatum/Kosten), aktuell nur Filter. Strukturierte Verknüpfung zu Gigs
  („welches Equipment nehmen wir mit" statt nur Freitext im bestehenden
  „Backline/Technik"-Feld) — eigenes, größeres Feature, kein Nebenbei-Fix.
- [ ] **Nav-Gruppierung „Band"** *(zurückgestellt, Stand 20.08.2026)*
  Mitglieder und Equipment unter einem gemeinsamen Hauptpunkt „Band" mit Sub-Nav statt
  zwei getrennten flachen Punkten. Bewusst nicht bei der Equipment-Einführung mitgemacht —
  braucht eine neue Submenü-Komponente (aktiver Zustand für Eltern- und Kindpunkt, mobile
  Darstellung), das hätte den Scope gesprengt. `components/nav-links.tsx` ist aktuell eine
  simple flache Liste.
- [ ] **Inline-„im Papierkorb"/„Rückgängig" nach Anhang-Löschen fehlt** *(entdeckt
  20.08.2026 beim Equipment-Test, pre-existing auch bei Songs)*
  Beim Löschen eines einzelnen Fotos/einer Rechnung (Equipment) bzw. Audio/Noten (Songs)
  verschwindet die Datei sofort komplett aus der Liste, statt den dokumentierten
  Zwischenzustand mit Rückgängig-Link zu zeigen. Ursache: `revalidatePath` löst ein
  Router-Refresh aus, das den Listeneintrag unmountet, bevor der lokale
  „im Papierkorb"-State rendern kann (`components/uploads.tsx`,
  `components/equipment-attachments.tsx` — identisches Verhalten bei beiden, verifiziert
  durch direkten Vergleich). Der Papierkorb selbst (`/papierkorb`, Wiederherstellen)
  funktioniert einwandfrei — betrifft nur den Komfort-Hinweis direkt auf der Seite.
- [ ] **Einnahmen-/Ausgaben-Übersicht („Kassa"/AE-Rechnung)** *(Idee, Stand 20.08.2026 —
  noch nicht spezifiziert, eigener Brainstorming-Durchlauf vor Umsetzung nötig)*
  Gig-Gagen und Equipment-Ausgaben zu einer laufenden Kassa-Übersicht mit Saldo
  zusammenführen, perspektivisch unter einem neuen Nav-Punkt „Band" → „Kassa"/„AE" (siehe
  Nav-Gruppierung oben). Bevorzugter Ansatz: **Hybrid** — keine neue generische
  Buchungstabelle für alles (doppelte Dateneingabe, Gefahr dass Gage/Anschaffung und
  Buchung auseinanderlaufen), sondern die Kassa-Seite live aus bestehenden Quellen
  zusammensetzen (Gig-Gagen aus `events.fee`, Equipment-Ausgaben aus
  `equipment.treasuryAmount`) plus eine schlanke neue Tabelle `treasuryEntries` nur für
  Buchungen ohne bestehende Heimat (Raummiete, Versicherung, Merch-Verkäufe, Spenden).
  Offene Fragen vor Umsetzung: Sichtbarkeit/Rollen (sieht das jedes Mitglied?),
  Nav-Struktur.
- [ ] **Öffentliches Self-Service-Signup für neue Bands** (Welle 4 macht Mandantenfähigkeit
  halb-offen: nur der Super-Admin legt neue Bands an. Ein Datenmodell dafür existiert bereits
  — `bands`, `invites` —, es fehlt aber die öffentliche Anmeldeseite, Email-Verifizierung für
  Fremdregistrierung und die nötigen Rechtstexte. Siehe
  [docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md](docs/superpowers/specs/2026-08-09-mandantenfaehigkeit-design.md))
- [ ] **Cleanup-Migration: `users.role` und `users.instrument` droppen** — seit Welle 4
  deprecated (Rolle/Instrument leben in `band_members`), bleiben nur als Quelle für den
  einmaligen Backfill stehen. Sobald sicher ist, dass alle Installationen migriert sind,
  als eigene Drop-Migration entfernen (SQLite kann Spalten seit 3.35 droppen).
- [x] **Auto-Deploy-Runner einrichten — auf diesem Hosting nicht möglich, verworfen
  07.08.2026.** Environment `production` mit „Required reviewers" (`iDobrounig`) und
  Repo-Variable `DEPLOY_PATH` sind per `gh api` gesetzt, bleiben aber ohne Wirkung: Der
  self-hosted Runner (.NET) prüft beim Start Lese-/Traversierrechte auf **jedes**
  Verzeichnis von `/` bis zum eigenen Ordner — bei diesem Shared-Hosting-Account gehört
  `/var/www` dem Hosting-System, nicht dem Account („Permission to read the directory
  contents is required for '…' and each directory up the hierarchy"). Das ist bewusste
  Kunden-Isolation des Hosters, nicht reparierbar ohne Provider-seitige Rechteänderung.
  Workflow (`.github/workflows/deploy.yml`, seit 1.14.2) bleibt im Repo für den Fall
  eines Hosting-Wechsels, läuft aber mangels Runner nie automatisch los. Seit 25.11.2026 in
  GitHub **deaktiviert** (`disabled_manually`), damit Releases keine ewig wartenden Läufe
  mehr erzeugen; bei einem Hosting-Wechsel mit `gh workflow enable "Deploy nach Release"`
  wieder einschalten.
  **Weiterhin manuell:** `./deploy.sh` auf dem Server nach jedem Release.

### Offene Grundsatzentscheidung: Open Source ernst gemeint?

**Beantwortet durch die [Markt-Analyse August 2026](docs/markt-analyse-2026-08.md):** Ja,
Open Source ist der empfohlene Weg — der einzige unbesetzte Claim in einem sonst besetzten,
preissensiblen Markt ist **self-hosted & datensouverän**. Die Umsetzung läuft über
**Welle 5 — Marktreife & Öffnung** (siehe oben).

Von den früher genannten Blockern sind zwei erledigt: Eine **Test-Basis existiert** seit
Welle 0 (Vitest), und **Docker-Compose** steht seit 12.12.2026. Das **i18n-Gerüst** steht seit 13.12.2026. Es bleibt die
Contribution-Reife (englisches README, `CONTRIBUTING.md`) als konkreter Punkt in Welle 5. Die deutschen Routen sind bewusst eine spätere, additive Stufe.

Die Tür zu **Open Core / Managed Hosting** (optionale gehostete Instanz für Nicht-Techniker)
bleibt offen; die SaaS-spezifischen Brocken (Self-Signup, Billing, SQLite→MariaDB) stehen
weiterhin unter „Später" und sind bewusst nicht Teil des No-Regret-Starts.

---

## ⚠️ Vor dem ersten echten Deployment beachten

1. `SESSION_SECRET` in `.env` setzen (sonst unsicheres Dev-Geheimnis)
2. Seed-Admin-Passwort ändern bzw. echten Admin anlegen und `admin@example.com` deaktivieren
3. `DATA_DIR` außerhalb des Deploy-Ordners legen + **Backup einrichten** (→ Welle 0)
4. `TZ` in `ecosystem.config.js` setzen, sonst stimmen die Zeitstempel nicht (→ Welle 0)
5. SMTP-Daten eintragen, wenn Mails gewünscht
6. Falls Reverse-Proxy (nginx/Apache) davor: Upload-Limit erhöhen (z.B. nginx `client_max_body_size 60m`), sonst scheitern Audio-Uploads
