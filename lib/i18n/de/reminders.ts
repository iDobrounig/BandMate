export const reminders = {
  highlight: "{title} — {when}",
  rsvp: {
    subject: "Sag noch zu: {title}",
    heading: "{kind} in 2 Tagen",
    intro: "Du hast für „{title}\" noch nicht zu- oder abgesagt.",
    cta: "Zu-/Absagen",
  },
  soon: {
    subject: "Morgen: {title}",
    heading: "{kind} morgen",
    intro: "Erinnerung: „{title}\" ist morgen.",
    agenda: "Auf der Agenda:\n{songs}",
    cta: "Zum Termin",
  },
} as const;
