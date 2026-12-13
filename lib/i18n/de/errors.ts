export const errors = {
  notFound: {
    title: "Seite nicht gefunden",
    text: "Diese Seite gibt es nicht (mehr).",
    home: "Zur Startseite",
  },
  file: {
    notLoggedIn: "Nicht angemeldet",
    notFound: "Nicht gefunden",
    missing: "Datei fehlt auf dem Server",
  },
  error: {
    title: "Da ist etwas schiefgelaufen",
    text: "Das tut uns leid. Versuch es noch einmal oder geh zurück zur Startseite.",
    retry: "Erneut versuchen",
    home: "Zur Startseite",
  },
} as const;
