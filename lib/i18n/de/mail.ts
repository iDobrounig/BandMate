export const mail = {
  footer: "BandMate · Internes Band-Dashboard",
  manageNotifications: "Benachrichtigungen verwalten",
  test: {
    heading: "Test-E-Mail",
    intro: "Diese Test-Mail bestätigt, dass der SMTP-Versand von BandMate funktioniert.",
    notConfigured:
      "SMTP_HOST ist nicht gesetzt. Bitte .env prüfen und die App danach neu starten (pm2 restart --update-env).",
    smtpError: "SMTP-Fehler: {message}",
  },
  reset: {
    heading: "Passwort zurücksetzen",
    intro:
      "Du hast ein neues Passwort für dein BandMate-Konto angefordert. Der Link ist eine Stunde gültig.",
    cta: "Neues Passwort vergeben",
  },
} as const;
