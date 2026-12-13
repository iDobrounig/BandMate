"use client";

import { useActionState, useState, useTransition } from "react";
import { uploadAttachment, deleteAttachment } from "@/lib/actions/attachments";
import { restoreItem } from "@/lib/actions/trash";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function UploadForm({
  songId,
  kind,
  instrumentSuggestions,
}: {
  songId: number;
  kind: "audio" | "sheet";
  instrumentSuggestions: string[];
}) {
  const t = useT();
  const [state, action] = useActionState(uploadAttachment, initial);

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="songId" value={songId} />
      <input type="hidden" name="kind" value={kind} />
      <div className="flex flex-wrap gap-2">
        <input
          className="input flex-1"
          type="file"
          name="file"
          required
          accept={
            kind === "audio"
              ? ".mp3,.m4a,.wav,.ogg,.flac,audio/*"
              : ".pdf,.png,.jpg,.jpeg,.webp"
          }
        />
        {kind === "sheet" && (
          <>
            <input
              className="input max-w-48"
              name="instrument"
              list={`instruments-upload-${songId}`}
              placeholder={t("songs.uploads.instrument")}
              required
            />
            <datalist id={`instruments-upload-${songId}`}>
              {instrumentSuggestions.map((i) => (
                <option key={i} value={i} />
              ))}
            </datalist>
          </>
        )}
        <SubmitButton className="btn" pendingText={t("songs.uploads.uploading")}>
          {t("songs.uploads.submit")}
        </SubmitButton>
      </div>
      <p className="text-xs text-faint">
        {kind === "audio" ? t("songs.uploads.audioHint") : t("songs.uploads.sheetHint")}
      </p>
      <FormMsg state={state} />
    </form>
  );
}

/**
 * Löschen legt die Datei in den Papierkorb. Hier gibt es keinen Redirect, an
 * den sich ein `?undo=` hängen ließe — also merkt sich die Komponente selbst,
 * dass gerade gelöscht wurde, und bietet das „Rückgängig" an Ort und Stelle an.
 */
export function DeleteAttachmentButton({
  attachmentId,
  name,
}: {
  attachmentId: number;
  name: string;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [geloescht, setGeloescht] = useState(false);

  if (geloescht) {
    return (
      <span className="flex items-center gap-2 text-xs text-faint">
        {t("songs.uploads.inTrash")}
        <button
          type="button"
          disabled={pending}
          className="text-accent-hi underline cursor-pointer disabled:opacity-50"
          onClick={() =>
            startTransition(async () => {
              await restoreItem("attachment", attachmentId);
              setGeloescht(false);
            })
          }
        >
          {t("songs.uploads.undo")}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      className="link-danger text-xs"
      onClick={() => {
        if (confirm(t("songs.uploads.confirmDelete", { name })))
          startTransition(async () => {
            await deleteAttachment(attachmentId);
            setGeloescht(true);
          });
      }}
    >
      {t("songs.uploads.delete")}
    </button>
  );
}
