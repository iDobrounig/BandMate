"use client";

import { useTransition } from "react";
import { setVote } from "@/lib/actions/interactions";
import { useT } from "@/lib/i18n/client";
import { IconThumbsUp, IconThumbsDown } from "@/components/icons";

export function VoteButtons({
  songId,
  myVote,
  upvoters,
  downvoters,
}: {
  songId: number;
  myVote: number;
  upvoters: string[];
  downvoters: string[];
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();

  const vote = (value: 1 | -1) =>
    startTransition(() => setVote(songId, myVote === value ? 0 : value));

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => vote(1)}
        title={
          upvoters.length
            ? t("songs.vote.forTitle", { names: upvoters.join(", ") })
            : t("songs.vote.forAction")
        }
        className={`btn ${
          myVote === 1
            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
            : ""
        }`}
      >
        <IconThumbsUp className="size-4" />
        <span className="mono-display">{upvoters.length}</span>
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => vote(-1)}
        title={
          downvoters.length
            ? t("songs.vote.againstTitle", { names: downvoters.join(", ") })
            : t("songs.vote.againstAction")
        }
        className={`btn ${
          myVote === -1 ? "border-red-500/60 bg-red-500/15 text-red-300" : ""
        }`}
      >
        <IconThumbsDown className="size-4" />
        <span className="mono-display">{downvoters.length}</span>
      </button>
    </div>
  );
}
