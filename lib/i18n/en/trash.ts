import type { Dictionary } from "../translate";

export const trash: Dictionary["trash"] = {
  title: "Trash",
  intro:
    "Deleted items stay here for {days} days and can be restored until then. After that they are removed for good — including their files.",
  empty: "The trash is empty.",
  deleted: "deleted {date}",
  deletedBy: " by {name}",
  daysLeft: { one: "{count} day left", other: "{count} days left" },
  daysLeftTitle: {
    one: "Will be permanently deleted in {count} day",
    other: "Will be permanently deleted in {count} days",
  },
  adminOnly:
    "Only an admin can delete permanently — it's the one action that can't be undone.",
  notBackup:
    "The trash is not a backup. It protects against accidental deletion for {days} days — only a backup helps against disk or server failures.",
  moreInHelp: "More in the help",
  kind: {
    song: "Song",
    setlist: "Setlist",
    event: "Event",
    attachment: "File",
    equipment: "Equipment",
    equipmentAttachment: "Equipment file",
  },
  series: "Series: {title}",
  seriesRange: "{count} events, {from} to {to}",
  attachmentOf: "for “{title}”",
  restore: "Restore",
  restoreTitle: "Restore “{label}”",
  pending: "One moment …",
  purge: "Delete permanently",
  purging: "Deleting …",
  confirmPurge:
    "Delete “{label}” permanently?\n\nThis can't be undone — not even from the trash.",
  confirmPurgeSeries:
    "Delete {count} events (“{label}”) permanently?\n\nThis can't be undone — not even from the trash.",
};
