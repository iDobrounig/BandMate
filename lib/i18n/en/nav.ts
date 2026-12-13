import type { Dictionary } from "../translate";

export const nav: Dictionary["nav"] = {
  dashboard: "Dashboard",
  songs: "Songs",
  setlists: "Setlists",
  events: "Events",
  members: "Members",
  equipment: "Equipment",
  menu: {
    label: "Menu",
    switchBand: "Switch band",
    help: "Help",
    settings: "Settings",
    trash: "Trash",
    logout: "Log out",
    logoutConfirm: "Really log out?",
  },
  undo: {
    message: "<b>“{label}”</b> is now in the trash.",
    restore: "Undo",
  },
  version: {
    available: "<b>New version available</b>. Reload to use it.",
    availableVersion: "<b>New version available</b> (→ {version}). Reload to use it.",
    reload: "Reload",
    later: "Later",
  },
  meta: {
    description: "Song suggestions, charts and setlists for the band",
    manifestDescription: "Songs, charts & setlists — the band's internal dashboard",
  },
};
