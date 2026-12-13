import type {
  SongStatus,
  PracticeState,
  EventKind,
  AttendanceStatus,
  NotificationKind,
  NotificationMode,
  NotifyChannel,
  EquipmentCategory,
  EquipmentStatus,
} from "@/lib/db/schema";

export const SONG_STATUS: Record<
  SongStatus,
  { badge: string; dot: string }
> = {
  suggestion: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    dot: "bg-sky-400",
  },
  rehearsing: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
  },
  repertoire: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  archived: {
    badge: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
    dot: "bg-zinc-500",
  },
};

export const STATUS_ORDER: SongStatus[] = [
  "suggestion",
  "rehearsing",
  "repertoire",
  "archived",
];

export const PRACTICE_STATUS: Record<
  PracticeState,
  { color: string }
> = {
  not_started: {
    color: "bg-zinc-500",
  },
  practicing: { color: "bg-amber-400" },
  ready: { color: "bg-emerald-400" },
};

export const EVENT_KIND: Record<
  EventKind,
  { badge: string; bar: string }
> = {
  rehearsal: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    bar: "bg-sky-400",
  },
  gig: {
    badge: "bg-accent/15 text-accent-hi border-accent/40",
    bar: "bg-accent",
  },
};

export const ATTENDANCE_STATUS: Record<
  AttendanceStatus,
  { symbol: string; color: string; btnActive: string }
> = {
  yes: {
    symbol: "✓",
    color: "text-emerald-400",
    btnActive: "border-emerald-500/60 bg-emerald-500/15 text-emerald-300",
  },
  maybe: {
    symbol: "?",
    color: "text-amber-400",
    btnActive: "border-amber-500/60 bg-amber-500/15 text-amber-300",
  },
  no: {
    symbol: "✗",
    color: "text-red-400",
    btnActive: "border-red-500/60 bg-red-500/15 text-red-300",
  },
};

export const EQUIPMENT_CATEGORY: Record<
  EquipmentCategory,
  { badge: string }
> = {
  amp: { badge: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  mic: { badge: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  pa_speaker: { badge: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  light: { badge: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" },
  cable_accessory: { badge: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30" },
  other: { badge: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30" },
};

export const EQUIPMENT_CATEGORY_ORDER: EquipmentCategory[] = [
  "amp",
  "mic",
  "pa_speaker",
  "light",
  "cable_accessory",
  "other",
];

export const EQUIPMENT_STATUS: Record<
  EquipmentStatus,
  { badge: string; dot: string }
> = {
  in_use: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  lent_out: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
  },
  broken: {
    badge: "bg-red-500/15 text-red-300 border-red-500/30",
    dot: "bg-red-400",
  },
  retired: {
    badge: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
    dot: "bg-zinc-500",
  },
};

export const EQUIPMENT_STATUS_ORDER: EquipmentStatus[] = [
  "in_use",
  "lent_out",
  "broken",
  "retired",
];

export const EQUIPMENT_PHOTO_MAX_BYTES = 20 * 1024 * 1024;
export const EQUIPMENT_INVOICE_MAX_BYTES = 20 * 1024 * 1024;

export const EQUIPMENT_PHOTO_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export const EQUIPMENT_INVOICE_MIMES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
  "image/heif",
]);

/** Schlüssel für `status.instrument.<id>`; angezeigt/gespeichert wird der übersetzte Text. */
export const INSTRUMENT_IDS = [
  "vocals",
  "guitar",
  "electric_guitar",
  "acoustic_guitar",
  "bass",
  "drums",
  "keys",
  "piano",
  "saxophone",
  "trumpet",
  "trombone",
  "percussion",
  "violin",
  "all",
] as const;

/**
 * Benachrichtigungen: welche Ereignisse gibt es, und was ist der Standard?
 * Entwurf: docs/specs/2026-07-23-benachrichtigungen-design.md
 *
 * `default` gilt, solange in `notification_settings` keine Zeile steht — es
 * werden nur Abweichungen gespeichert. Ein später ergänzter Ereignistyp
 * bekommt dadurch automatisch einen sinnvollen Wert, ohne Nachmigration.
 */
export const NOTIFY_KINDS: Record<
  NotificationKind,
  { default: NotificationMode; modes: NotificationMode[] }
> = {
  suggestion: {
    default: "sofort",
    modes: ["sofort", "gesammelt", "nie"],
  },
  comment: {
    default: "sofort",
    modes: ["sofort", "gesammelt", "nie"],
  },
  event_new: {
    default: "sofort",
    modes: ["sofort", "gesammelt", "nie"],
  },
  event_changed: {
    default: "sofort",
    modes: ["sofort", "gesammelt", "nie"],
  },
  reminder: {
    // Eine Erinnerung im Wochen-Digest wäre sinnlos — deshalb kein "gesammelt".
    default: "sofort",
    modes: ["sofort", "nie"],
  },
};

export const NOTIFY_KIND_ORDER: NotificationKind[] = [
  "reminder",
  "event_new",
  "event_changed",
  "suggestion",
  "comment",
];

/**
 * Über welchen Kanal „Sofort"-Nachrichten und Erinnerungen kommen
 * (users.notifyChannel). Ohne aktives Push-Gerät kommt immer Mail.
 */
export const NOTIFY_CHANNEL_ORDER: NotifyChannel[] = ["beides", "push", "mail"];

/**
 * Aufbewahrung im Papierkorb. Muss KÜRZER bleiben als `RETENTION_DAYS` in
 * `scripts/backup.sh` (35) — sonst liegt eine endgültig gelöschte Datei in
 * keinem Backup mehr, weil die Läufe aus ihrer Lebenszeit längst rotiert sind.
 * Siehe docs/specs/2026-07-23-papierkorb-design.md.
 */
export const TRASH_RETENTION_DAYS = 30;

export const AUDIO_MAX_BYTES = 50 * 1024 * 1024;
export const SHEET_MAX_BYTES = 20 * 1024 * 1024;

export const AUDIO_MIMES = new Set([
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/flac",
  "audio/aac",
]);

export const SHEET_MIMES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

/**
 * Browser-Audio-Aufnahme (MediaRecorder): Ziel-Bitrate fürs ffmpeg-Transcoding
 * nach OGG/Opus. Bewusst niedrig, damit auch mehrstündige Proben-Mitschnitte
 * unter dem Server-Action-Limit (next.config.ts, 60 MB) bleiben.
 */
export const RECORDING_BITRATE_KBPS = 48;

/** Sicherheits-Auto-Stopp, falls das Stoppen der Aufnahme vergessen wird. */
export const RECORDING_MAX_MS = 3 * 60 * 60 * 1000;
