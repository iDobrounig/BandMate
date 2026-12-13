import type { Dictionary } from "../translate";

export const profile: Dictionary["profile"] = {
  language: {
    label: "Language",
    hint: "Applies to you everywhere in BandMate. “Default” follows this installation's setting.",
    default: "Default ({language})",
    defaultName: { de: "German", en: "English" },
    own: { de: "Deutsch", en: "English" },
  },
};
