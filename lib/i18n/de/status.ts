export const status = {
  song: {
    suggestion: "Vorschlag",
    rehearsing: "In Probe",
    repertoire: "Repertoire",
    archived: "Archiv",
  },
  practice: {
    not_started: { label: "Noch nicht angeschaut", short: "offen" },
    practicing: { label: "Übe noch", short: "übt" },
    ready: { label: "Kann ich", short: "sitzt" },
  },
  event: {
    rehearsal: "Probe",
    gig: "Gig",
  },
  attendance: {
    yes: "Zusagen",
    maybe: "Vielleicht",
    no: "Absagen",
  },
  equipmentCategory: {
    amp: "Verstärker",
    mic: "Mikrofon",
    pa_speaker: "Lautsprecher/PA",
    light: "Licht",
    cable_accessory: "Kabel/Zubehör",
    other: "Sonstiges",
  },
  equipmentStatus: {
    in_use: "In Nutzung",
    lent_out: "Verliehen",
    broken: "Defekt",
    retired: "Ausgemustert",
  },
  notifyKind: {
    suggestion: {
      label: "Neue Songvorschläge",
      hint: "Wenn jemand einen Song zur Abstimmung stellt",
    },
    comment: {
      label: "Kommentare im Bandchat",
      hint: "Wenn jemand etwas zu einem Song schreibt",
    },
    event_new: {
      label: "Neue Termine",
      hint: "Wenn eine Probe oder ein Gig angelegt wird",
    },
    event_changed: {
      label: "Geänderte Termine",
      hint: "Wenn sich Datum, Uhrzeit oder Ort ändern",
    },
    reminder: {
      label: "Termin-Erinnerungen",
      hint: "Zwei Tage vorher, wenn du noch nicht zugesagt hast, und am Vortag",
    },
  },
  notifyMode: {
    sofort: { label: "Sofort", hint: "einzeln, sobald es passiert" },
    gesammelt: { label: "Gesammelt", hint: "nur im Wochen-Digest am Sonntag" },
    nie: { label: "Nie", hint: "gar keine Benachrichtigung" },
  },
  notifyChannel: {
    beides: { label: "Beides", hint: "Push aufs Gerät und zusätzlich Mail" },
    push: { label: "Push", hint: "nur Push; ohne aktives Gerät weiter per Mail" },
    mail: { label: "Mail", hint: "nur Mail, kein Push" },
  },
  instrument: {
    vocals: "Gesang",
    guitar: "Gitarre",
    electric_guitar: "E-Gitarre",
    acoustic_guitar: "Akustikgitarre",
    bass: "Bass",
    drums: "Schlagzeug",
    keys: "Keys",
    piano: "Klavier",
    saxophone: "Saxophon",
    trumpet: "Trompete",
    trombone: "Posaune",
    percussion: "Percussion",
    violin: "Geige",
    all: "Alle",
  },
} as const;
