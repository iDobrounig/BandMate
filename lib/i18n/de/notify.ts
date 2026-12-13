export const notify = {
  dateTime: "{date}, {time} Uhr",
  location: "Ort: {location}",
  suggestion: {
    subject: "Neuer Songvorschlag: {title}",
    heading: "Neuer Songvorschlag",
    intro: "{name} hat einen neuen Song vorgeschlagen:",
    cta: "Jetzt anhören und abstimmen",
  },
  comment: {
    subject: "Neuer Kommentar zu „{title}\"",
    heading: "Neuer Kommentar",
    intro: "{name} schreibt zu „{title}\":",
    cta: "Antworten",
  },
  eventNew: {
    subject: "Neuer Termin: {title} ({kind})",
    heading: "Neuer Termin",
    intro: "{name} hat einen neuen Termin angelegt:",
    highlight: "{title} ({kind})",
    weekly: "Wöchentlich ab {from} bis {to} ({count} Termine)",
    cta: "Zu-/Absagen",
  },
  eventChanged: {
    subject: "Termin geändert: {title} ({kind})",
    heading: "Termin geändert",
    intro: "{name} hat „{title}\" geändert:",
    cta: "Zum Termin",
  },
  seriesChanged: {
    subject: "Serientermin geändert: {title} ({kind})",
    heading: "Serientermin geändert",
    intro: "{name} hat alle kommenden Termine der Serie „{title}\" geändert:",
    cta: "Zum Termin",
  },
  device: {
    unknown: "Unbekanntes Gerät",
    generic: "Gerät",
  },
  testPush: "Test-Push: Benachrichtigungen kommen auf diesem Gerät an. 🎸",
} as const;
