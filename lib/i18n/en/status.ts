import type { Dictionary } from "../translate";

export const status: Dictionary["status"] = {
  song: {
    suggestion: "Suggestion",
    rehearsing: "In rehearsal",
    repertoire: "Repertoire",
    archived: "Archive",
  },
  practice: {
    not_started: { label: "Not looked at yet", short: "open" },
    practicing: { label: "Still practising", short: "learning" },
    ready: { label: "Got it", short: "nailed" },
  },
  event: {
    rehearsal: "Rehearsal",
    gig: "Gig",
  },
  attendance: {
    yes: "Accept",
    maybe: "Maybe",
    no: "Decline",
  },
  equipmentCategory: {
    amp: "Amp",
    mic: "Microphone",
    pa_speaker: "Speaker/PA",
    light: "Lighting",
    cable_accessory: "Cables/Accessories",
    other: "Other",
  },
  equipmentStatus: {
    in_use: "In use",
    lent_out: "Lent out",
    broken: "Broken",
    retired: "Retired",
  },
  notifyKind: {
    suggestion: {
      label: "New song suggestions",
      hint: "When someone puts a song up for a vote",
    },
    comment: {
      label: "Band chat comments",
      hint: "When someone writes something on a song",
    },
    event_new: {
      label: "New events",
      hint: "When a rehearsal or gig is created",
    },
    event_changed: {
      label: "Changed events",
      hint: "When the date, time or venue changes",
    },
    reminder: {
      label: "Event reminders",
      hint: "Two days before if you haven't responded yet, and the day before",
    },
  },
  notifyMode: {
    sofort: { label: "Instantly", hint: "one by one, as it happens" },
    gesammelt: { label: "Digest", hint: "only in the weekly digest on Sunday" },
    nie: { label: "Never", hint: "no notifications at all" },
  },
  notifyChannel: {
    beides: { label: "Both", hint: "Push to your device plus email" },
    push: { label: "Push", hint: "push only; falls back to email without an active device" },
    mail: { label: "Email", hint: "email only, no push" },
  },
  instrument: {
    vocals: "Vocals",
    guitar: "Guitar",
    electric_guitar: "Electric guitar",
    acoustic_guitar: "Acoustic guitar",
    bass: "Bass",
    drums: "Drums",
    keys: "Keys",
    piano: "Piano",
    saxophone: "Saxophone",
    trumpet: "Trumpet",
    trombone: "Trombone",
    percussion: "Percussion",
    violin: "Violin",
    all: "Everyone",
  },
};
