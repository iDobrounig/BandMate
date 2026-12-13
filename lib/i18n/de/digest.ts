export const digest = {
  subject: "Dein Wochenrückblick",
  heading: "Dein BandMate-Wochenrückblick",
  intro: "Servus {name}, das steht diese Woche für dich an:",
  openRsvp: "Noch nicht zu-/abgesagt: {title} am {when}",
  openSuggestions: {
    one: "{count} Vorschlag wartet auf deine Stimme",
    other: "{count} Vorschläge warten auf deine Stimme",
  },
  unpracticed: {
    one: "Für {title} am {date}: {count} Agenda-Song, den du noch nicht kannst",
    other: "Für {title} am {date}: {count} Agenda-Songs, die du noch nicht kannst",
  },
  newSuggestion: "Neuer Vorschlag: {song}",
  newEvent: "Neuer Termin: {title} am {date}",
  newComments: {
    one: "{count} neuer Kommentar im Bandchat",
    other: "{count} neue Kommentare im Bandchat",
  },
  cta: "Zum Dashboard",
} as const;
