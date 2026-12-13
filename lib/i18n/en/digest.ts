import type { Dictionary } from "../translate";

export const digest: Dictionary["digest"] = {
  subject: "Your weekly recap",
  heading: "Your BandMate weekly recap",
  intro: "Hi {name}, here's what's on for you this week:",
  openRsvp: "Not answered yet: {title} on {when}",
  openSuggestions: {
    one: "{count} suggestion is waiting for your vote",
    other: "{count} suggestions are waiting for your vote",
  },
  unpracticed: {
    one: "For {title} on {date}: {count} agenda song you can't play yet",
    other: "For {title} on {date}: {count} agenda songs you can't play yet",
  },
  newSuggestion: "New suggestion: {song}",
  newEvent: "New event: {title} on {date}",
  newComments: {
    one: "{count} new comment in the band chat",
    other: "{count} new comments in the band chat",
  },
  cta: "Go to dashboard",
};
