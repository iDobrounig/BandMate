export const trash = {
  title: "Papierkorb",
  intro:
    "Gelöschtes bleibt {days} Tage hier liegen und lässt sich bis dahin zurückholen. Danach wird es endgültig entfernt — auch die zugehörigen Dateien.",
  empty: "Der Papierkorb ist leer.",
  deleted: "gelöscht {date}",
  deletedBy: " von {name}",
  daysLeft: { one: "noch {count} Tag", other: "noch {count} Tage" },
  daysLeftTitle: {
    one: "Wird in {count} Tag endgültig gelöscht",
    other: "Wird in {count} Tagen endgültig gelöscht",
  },
  adminOnly:
    "Endgültig löschen kann nur ein Admin — das ist die einzige Aktion, die sich nicht mehr rückgängig machen lässt.",
  notBackup:
    "Der Papierkorb ist kein Backup. Er greift {days} Tage lang gegen versehentliches Löschen — gegen Platten- oder Serverausfälle hilft nur die Datensicherung.",
  moreInHelp: "Mehr dazu in der Hilfe",
  kind: {
    song: "Song",
    setlist: "Setliste",
    event: "Termin",
    attachment: "Datei",
    equipment: "Equipment",
    equipmentAttachment: "Equipment-Datei",
  },
  series: "Serie: {title}",
  seriesRange: "{count} Termine, {from} bis {to}",
  attachmentOf: "zu „{title}\"",
  restore: "Wiederherstellen",
  restoreTitle: "„{label}\" wiederherstellen",
  pending: "Einen Moment …",
  purge: "Endgültig löschen",
  purging: "Lösche …",
  confirmPurge:
    "„{label}\" endgültig löschen?\n\nDas lässt sich nicht mehr rückgängig machen — auch nicht über den Papierkorb.",
  confirmPurgeSeries:
    "{count} Termine („{label}\") endgültig löschen?\n\nDas lässt sich nicht mehr rückgängig machen — auch nicht über den Papierkorb.",
} as const;
