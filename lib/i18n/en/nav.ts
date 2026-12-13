import type { Dictionary } from "../translate";

export const nav: Dictionary["nav"] = {
  dashboard: "Dashboard",
  songs: "Songs",
  setlists: "Setlists",
  events: "Events",
  members: "Members",
  equipment: "Gear",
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
    quoted: "“{label}”",
    inTrash: "is now in the trash.",
    restore: "Undo",
  },
  version: {
    available: "New version available",
    hint: "Reload to use it.",
    reload: "Reload",
    later: "Later",
  },
  meta: {
    description: "Song suggestions, charts and setlists for the band",
    manifestDescription: "Songs, charts & setlists — the band's internal dashboard",
  },
};
