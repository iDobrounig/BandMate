"use client";

import { useTransition } from "react";
import { setSongStatus, deleteSong } from "@/lib/actions/songs";
import { STATUS_ORDER } from "@/lib/constants";
import { useT } from "@/lib/i18n/client";
import type { SongStatus } from "@/lib/db/schema";

/** Status-Wechsel mit hervorgehobenem "nächsten Schritt". */
export function SongStatusActions({
  songId,
  status,
}: {
  songId: number;
  status: SongStatus;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();

  const nextStep: Partial<Record<SongStatus, { to: SongStatus; label: string }>> = {
    suggestion: { to: "rehearsing", label: t("songs.status.toRehearsing") },
    rehearsing: { to: "repertoire", label: t("songs.status.toRepertoire") },
    repertoire: { to: "archived", label: t("songs.status.toArchived") },
  };
  const next = nextStep[status];
  const others = STATUS_ORDER.filter((s) => s !== status && s !== next?.to);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {next && (
        <button
          type="button"
          disabled={pending}
          className="btn btn-primary btn-sm"
          onClick={() => startTransition(() => setSongStatus(songId, next.to))}
        >
          {next.label}
        </button>
      )}
      {others.map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending}
          className="btn btn-sm"
          onClick={() => startTransition(() => setSongStatus(songId, s))}
        >
          {t(`status.song.${s}`)}
        </button>
      ))}
    </div>
  );
}

/** Song löschen (Papierkorb), an derselben Stelle wie bei Setliste/Termin: im Kopf neben „Bearbeiten". */
export function DeleteSongButton({
  songId,
  title,
  setlistCount,
  agendaCount,
}: {
  songId: number;
  title: string;
  setlistCount: number;
  agendaCount: number;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className="btn btn-sm btn-danger"
      onClick={() => {
        // Verweise bleiben beim Soft Delete stehen und werden nur
        // ausgeblendet — die Setliste schrumpft also scheinbar grundlos.
        // Deshalb vorher sagen, was passieren wird.
        const setlists = t("songs.delete.setlists", { count: setlistCount });
        const agendas = t("songs.delete.agendas", { count: agendaCount });
        const orte =
          setlistCount > 0 && agendaCount > 0
            ? t("songs.delete.places", { setlists, agendas })
            : setlistCount > 0
              ? setlists
              : agendaCount > 0
                ? agendas
                : "";
        if (
          confirm(
            orte
              ? t("songs.delete.confirmUsed", { title, places: orte })
              : t("songs.delete.confirm", { title })
          )
        )
          startTransition(() => deleteSong(songId));
      }}
    >
      {t("songs.delete.button")}
    </button>
  );
}
