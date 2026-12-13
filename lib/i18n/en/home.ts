import type { Dictionary } from "../translate";

export const home: Dictionary["home"] = {
  greeting: "Hi, {name}!",
  summaryOpen: { one: "{count} open suggestion", other: "{count} open suggestions" },
  summaryRehearsing: "{count} in rehearsal",
  summaryRepertoire: "{count} in the repertoire",
  suggestSong: "+ Suggest a song",
  all: "all →",
  songCount: { one: "{count} song", other: "{count} songs" },
  hot: {
    title: "Hot suggestions",
    empty: "No open suggestions — time for new ideas!",
    by: "by {name}",
    openShort: "open",
    openLong: "not voted yet",
  },
  rehearsing: {
    title: "Currently in rehearsal",
    ready: { one: "✓ {count} has it down", other: "✓ {count} have it down" },
  },
  setlists: {
    title: "Setlists",
    empty: "No upcoming setlists.",
    create: "Create →",
    noDate: "no date",
  },
  events: {
    title: "Upcoming events",
    empty: "No upcoming events.",
    create: "Create →",
    open: "open",
  },
  chat: {
    title: "Latest in the band chat",
    empty: "No comments yet.",
    on: "on",
  },
  todo: {
    title: "What's on your plate",
    on: "on {date}",
    onAt: "on {date} at {time}",
    nextRehearsal: "Next rehearsal: <l>{title}</l> {when} — {songs}",
    nextGig: "Next gig: <l>{title}</l> {when} — {songs}",
    openEvent: "<l>{title}</l> {when} — no reply yet",
    voteOne: "Not voted yet: <l>{title}</l>",
    voteMany: {
      one: "<l>{count} suggestion</l> is waiting for your vote",
      other: "<l>{count} suggestions</l> are waiting for your vote",
    },
    agenda: {
      one: "For <l>{title}</l> {when}: 1 agenda song you can't play yet (<songs></songs>)",
      other: "For <l>{title}</l> {when}: {count} agenda songs you can't play yet (<songs></songs>)",
    },
    newComments: {
      one: "1 new comment since your last visit",
      other: "{count} new comments since your last visit",
    },
    setlistLabel: "Setlist: {name} ({songs})",
    nothingPlanned: "nothing planned yet",
  },
};
