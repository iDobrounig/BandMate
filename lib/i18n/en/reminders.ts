import type { Dictionary } from "../translate";

export const reminders: Dictionary["reminders"] = {
  highlight: "{title} — {when}",
  rsvp: {
    subject: "Please RSVP: {title}",
    heading: "{kind} in 2 days",
    intro: "You haven't said yet whether you're in for “{title}”.",
    cta: "RSVP",
  },
  soon: {
    subject: "Tomorrow: {title}",
    heading: "{kind} tomorrow",
    intro: "Reminder: “{title}” is tomorrow.",
    agenda: "On the agenda:\n{songs}",
    cta: "View event",
  },
};
