import type { Dictionary } from "../translate";

export const notify: Dictionary["notify"] = {
  dateTime: "{date}, {time}",
  location: "Location: {location}",
  suggestion: {
    subject: "New song suggestion: {title}",
    heading: "New song suggestion",
    intro: "{name} suggested a new song:",
    cta: "Listen and vote now",
  },
  comment: {
    subject: "New comment on “{title}”",
    heading: "New comment",
    intro: "{name} commented on “{title}”:",
    cta: "Reply",
  },
  eventNew: {
    subject: "New event: {title} ({kind})",
    heading: "New event",
    intro: "{name} added a new event:",
    highlight: "{title} ({kind})",
    weekly: "Weekly from {from} to {to} ({count} events)",
    cta: "RSVP",
  },
  eventChanged: {
    subject: "Event changed: {title} ({kind})",
    heading: "Event changed",
    intro: "{name} changed “{title}”:",
    cta: "View event",
  },
  seriesChanged: {
    subject: "Recurring event changed: {title} ({kind})",
    heading: "Recurring event changed",
    intro: "{name} changed all upcoming dates of the series “{title}”:",
    cta: "View event",
  },
  device: {
    unknown: "Unknown device",
    generic: "Device",
  },
  testPush: "Test push: notifications are arriving on this device. 🎸",
};
