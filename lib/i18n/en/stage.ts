import type { Dictionary } from "../translate";

export const stage: Dictionary["stage"] = {
  title: "Stage mode",
  set: "Set",
  nav: {
    back: "Back",
    next: "Next",
    full: "Full",
    fullShort: "Full",
    stand: "Music stand",
    fullscreen: "Fullscreen",
    exit: "Exit",
  },
  song: {
    sheetDefault: "Charts",
    noContent: "No charts or chords saved for this song.",
    pdfUnsupported: "Your browser can't display PDFs inline.",
    openPdf: "Open PDF in a new tab",
    lyrics: "Lyrics/chords",
    toolsOpen: "▾ Tools",
    toolsClosed: "▸ Tools",
    font: "Text size",
  },
  metronome: {
    songTempo: "Song tempo",
  },
  breakPage: {
    title: "Break",
    minutes: "{minutes} min",
    start: "▶ Start break",
    nextWith: "Up next:",
  },
  minimal: {
    now: "Now",
    next: "Up next",
    end: "— End —",
  },
  upcoming: {
    break: "⏸ Break",
    breakLabeled: "⏸ Break: {label}",
    breakMinutes: "⏸ Break · {minutes} min",
    breakMinutesLabeled: "⏸ Break · {minutes} min: {label}",
    section: "▸ Set: {label}",
    key: "Key {key}",
  },
};
