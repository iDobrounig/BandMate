"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { attachments, songs } from "@/lib/db/schema";
import { requireBandContext } from "@/lib/auth";
import { saveUpload } from "@/lib/files";
import type { FormState } from "@/lib/actions/auth";
import { errorText } from "@/lib/i18n/localized-error";
import { getT } from "@/lib/i18n/server";

export async function uploadAttachment(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const songId = Number(formData.get("songId"));
  const kind = formData.get("kind") === "audio" ? "audio" : "sheet";
  const instrument = String(formData.get("instrument") ?? "").trim();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return { error: t("songs.errors.chooseFile") };
  }
  if (kind === "sheet" && !instrument) {
    return { error: t("songs.errors.instrumentRequired") };
  }

  const song = await db.query.songs.findFirst({
    where: and(eq(songs.id, songId), eq(songs.bandId, bandId)),
  });
  if (!song) return { error: t("songs.errors.songNotFound") };

  try {
    await saveUpload({ file, songId, kind, instrument, userId: user.id });
  } catch (err) {
    return { error: errorText(err, t, "songs.errors.uploadFailed") };
  }

  revalidatePath(`/songs/${songId}`);
  return { success: t("songs.success.fileUploaded") };
}

/**
 * Legt die Datei in den Papierkorb. Sie bleibt auf der Platte, bis endgültig
 * gelöscht wird — das „Rückgängig" in der Songseite hängt daran.
 */
export async function deleteAttachment(attachmentId: number) {
  const { user, bandId } = await requireBandContext();
  const [row] = await db
    .select({ id: attachments.id, songId: attachments.songId })
    .from(attachments)
    .innerJoin(songs, eq(attachments.songId, songs.id))
    .where(and(eq(attachments.id, attachmentId), eq(songs.bandId, bandId)))
    .limit(1);
  if (!row) return;
  await db
    .update(attachments)
    .set({ deletedAt: new Date(), deletedById: user.id })
    .where(eq(attachments.id, attachmentId));
  revalidatePath(`/songs/${row.songId}`);
}
