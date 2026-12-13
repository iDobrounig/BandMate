export const settings = {
  metaTitle: "Einstellungen",
  title: "Einstellungen",
  intro: "Band-Einstellungen und Wartung.",
  smtp: {
    title: "SMTP-Verbindung testen",
    text: "Prüft die SMTP-Verbindung und verschickt eine echte Test-Mail — praktisch, um neue SMTP-Zugangsdaten in der <code>.env</code> zu überprüfen, ohne die Server-Logs öffnen zu müssen.",
    submit: "Test-Mail senden",
    pending: "Sende …",
    addressRequired: "Bitte eine E-Mail-Adresse angeben.",
    sent: "Test-Mail an {to} gesendet.",
  },
} as const;
