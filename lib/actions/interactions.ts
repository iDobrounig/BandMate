"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  votes,
  practiceStatus,
  comments,
  songs,
  type PracticeState,
} from "@/lib/db/schema";
import { requireBandContext } from "@/lib/auth";
import { oneOf } from "@/lib/security";
import { notifyBand } from "@/lib/notify";
import type { FormState } from "@/lib/actions/auth";
import { getT } from "@/lib/i18n/server";

/** Prüft, ob der Song zur Band gehört — Voraussetzung für jede Interaktion. */
async function songInBand(songId: number, bandId: number): Promise<boolean> {
  return !!(await db.query.songs.findFirst({
    where: and(eq(songs.id, songId), eq(songs.bandId, bandId)),
  }));
}

/** value: +1 / -1 stimmt ab, 0 entfernt die eigene Stimme. */
export async function setVote(songId: number, value: 1 | -1 | 0) {
  const { user, bandId } = await requireBandContext();
  // Sonst ließe sich per POST z.B. value: 1000 speichern → Stimmen manipuliert.
  if (!oneOf(value, [1, -1, 0] as const)) return;
  if (!(await songInBand(songId, bandId))) return;
  if (value === 0) {
    await db
      .delete(votes)
      .where(and(eq(votes.songId, songId), eq(votes.userId, user.id)));
  } else {
    await db
      .insert(votes)
      .values({ songId, userId: user.id, value })
      .onConflictDoUpdate({
        target: [votes.songId, votes.userId],
        set: { value },
      });
  }
  revalidatePath("/", "layout");
}

export async function setPracticeState(songId: number, status: PracticeState) {
  const { user, bandId } = await requireBandContext();
  if (!oneOf(status, practiceStatus.status.enumValues)) return;
  if (!(await songInBand(songId, bandId))) return;
  await db
    .insert(practiceStatus)
    .values({ songId, userId: user.id, status })
    .onConflictDoUpdate({
      target: [practiceStatus.songId, practiceStatus.userId],
      set: { status },
    });
  revalidatePath(`/songs/${songId}`);
}

export async function addComment(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const songId = Number(formData.get("songId"));
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: t("songs.errors.commentEmpty") };
  if (body.length > 2000) return { error: t("songs.errors.commentTooLong") };

  const song = await db.query.songs.findFirst({
    where: and(eq(songs.id, songId), eq(songs.bandId, bandId)),
  });
  if (!song) return { error: t("songs.errors.songNotFound") };

  await db.insert(comments).values({ songId, userId: user.id, body });

  {
    notifyBand({
      kind: "comment",
      bandId,
      content: (t) => ({
        subject: t("notify.comment.subject", { title: song.title }),
        heading: t("notify.comment.heading"),
        intro: t("notify.comment.intro", { name: user.name, title: song.title }),
        quote: body,
        cta: {
          label: t("notify.comment.cta"),
          url: `${process.env.APP_URL ?? ""}/songs/${songId}`,
        },
      }),
      excludeUserId: user.id,
    });
  }

  revalidatePath(`/songs/${songId}`);
  return { success: t("songs.success.commentSent") };
}

export async function deleteComment(commentId: number) {
  const { user, bandId, role } = await requireBandContext();
  const comment = await db.query.comments.findFirst({
    where: eq(comments.id, commentId),
  });
  if (!comment) return;
  // Kommentar muss zu einem Song DIESER Band gehören.
  if (!(await songInBand(comment.songId, bandId))) return;
  // Eigene Kommentare oder als Band-Admin löschen
  if (comment.userId !== user.id && role !== "band_admin") return;
  await db.delete(comments).where(eq(comments.id, commentId));
  revalidatePath(`/songs/${comment.songId}`);
}
