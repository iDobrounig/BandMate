export const nav = {
  dashboard: "Dashboard",
  songs: "Songs",
  setlists: "Setlisten",
  events: "Termine",
  members: "Mitglieder",
  equipment: "Equipment",
  menu: {
    label: "Menü",
    switchBand: "Band wechseln",
    help: "Hilfe",
    settings: "Einstellungen",
    trash: "Papierkorb",
    logout: "Abmelden",
    logoutConfirm: "Wirklich abmelden?",
  },
  undo: {
    message: "<b>„{label}\"</b> liegt jetzt im Papierkorb.",
    restore: "Rückgängig",
  },
  version: {
    available: "<b>Neue Version verfügbar</b>. Lade neu, um sie zu nutzen.",
    availableVersion: "<b>Neue Version verfügbar</b> (→ {version}). Lade neu, um sie zu nutzen.",
    reload: "Neu laden",
    later: "Später",
  },
  meta: {
    description: "Songvorschläge, Noten und Setlisten für die Band",
    manifestDescription: "Songs, Noten & Setlisten — das interne Band-Dashboard",
  },
} as const;
