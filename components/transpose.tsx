"use client";

import { useMemo, useTransition } from "react";
import { transposeLyrics, transposeKey, capoShapeLyrics, capoShapeKey } from "@/lib/chords";
import { saveTransposedLyrics } from "@/lib/actions/songs";
import { useCapoOffset } from "@/lib/hooks/use-capo-offset";
import { CapoSelect } from "@/components/capo-control";
import { useT } from "@/lib/i18n/client";

export function TransposableLyrics({
  songId,
  lyrics,
  songKey,
  capo,
}: {
  songId: number;
  lyrics: string;
  songKey: string | null;
  capo?: number | null;
}) {
  const t = useT();
  const { offset, capoFret, capoMode, bumpSemitone, setCapo, reset } = useCapoOffset();
  const [pending, startTransition] = useTransition();

  const shown = useMemo(
    () => (capoMode ? capoShapeLyrics(lyrics, capoFret) : transposeLyrics(lyrics, offset)),
    [lyrics, offset, capoMode, capoFret]
  );
  const shownKey = useMemo(() => {
    if (!songKey) return songKey;
    if (capoMode) return capoShapeKey(songKey, capoFret);
    if (offset !== 0) return transposeKey(songKey, offset);
    return songKey;
  }, [songKey, offset, capoMode, capoFret]);

  const save = () => {
    if (
      !confirm(
        shownKey && shownKey !== songKey
          ? t("songs.transpose.confirmKey", {
              count: Math.abs(offset),
              offset: `${offset > 0 ? "+" : ""}${offset}`,
              key: shownKey,
            })
          : t("songs.transpose.confirm", {
              count: Math.abs(offset),
              offset: `${offset > 0 ? "+" : ""}${offset}`,
            })
      )
    )
      return;
    startTransition(async () => {
      await saveTransposedLyrics(songId, shown, shownKey);
      reset();
    });
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="label mb-0">{t("songs.transpose.label")}</span>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => bumpSemitone(-1)}
        >
          − ½
        </button>
        <span
          className={`mono-display w-10 text-center text-sm font-bold ${
            offset !== 0 ? "text-accent-hi" : "text-faint"
          }`}
        >
          {offset > 0 ? `+${offset}` : offset}
        </span>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => bumpSemitone(1)}
        >
          + ½
        </button>

        <CapoSelect capoFret={capoFret} onChange={setCapo} />
        {capo != null && capo > 0 && !capoMode && (
          <button type="button" className="btn btn-sm" onClick={() => setCapo(capo)}>
            {t("songs.transpose.fretShapes", { capo })}
          </button>
        )}

        {capoMode ? (
          <>
            <span className="mono-display text-sm text-accent-hi">
              {t("songs.transpose.shapesAt", { fret: capoFret })}
            </span>
            <button type="button" className="btn btn-sm" onClick={reset}>
              {t("songs.transpose.showSounding")}
            </button>
          </>
        ) : (
          offset !== 0 && (
            <>
              {shownKey && (
                <span className="mono-display text-sm text-mute">→ {shownKey}</span>
              )}
              <button type="button" className="btn btn-sm" onClick={reset}>
                {t("songs.transpose.original")}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={pending}
                onClick={save}
              >
                {pending ? t("songs.transpose.saving") : t("songs.transpose.save")}
              </button>
            </>
          )
        )}
      </div>
      <pre className="card mono-display overflow-x-auto p-4 sm:p-5 text-xs sm:text-sm leading-relaxed whitespace-pre">
        {shown}
      </pre>
    </div>
  );
}
