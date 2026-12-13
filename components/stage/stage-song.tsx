"use client";

import { useMemo, useState } from "react";
import type { StagePage, StageSheet } from "./types";
import { transposeLyrics, transposeKey, capoShapeLyrics, capoShapeKey } from "@/lib/chords";
import { useCapoOffset } from "@/lib/hooks/use-capo-offset";
import { CapoSelect } from "@/components/capo-control";
import { StageMetronome } from "./stage-metronome";
import { useT } from "@/lib/i18n/client";
import type { T } from "@/lib/i18n/translate";

export type ViewSel = { kind: "lyrics" } | { kind: "instrument"; instrument: string };

const sheetLabel = (s: StageSheet, t: T) => s.instrument ?? t("stage.song.sheetDefault");

export function StageSong({
  page,
  view,
  onViewChange,
  fontScale,
  onFontChange,
  onMetronomeFlash,
}: {
  page: StagePage;
  view: ViewSel;
  onViewChange: (v: ViewSel) => void;
  fontScale: number;
  onFontChange: (delta: number) => void;
  onMetronomeFlash?: (flash: boolean, accent: boolean) => void;
}) {
  const t = useT();
  const { offset, capoFret, capoMode, bumpSemitone, setCapo, reset } = useCapoOffset();
  const [showTools, setShowTools] = useState(false);

  // Eindeutige Instrumente dieses Songs (erste Datei je Instrument gewinnt).
  const byLabel = useMemo(() => {
    const m = new Map<string, StageSheet>();
    for (const s of page.sheets) {
      const l = sheetLabel(s, t);
      if (!m.has(l)) m.set(l, s);
    }
    return m;
  }, [page.sheets, t]);

  const activeSheet =
    view.kind === "instrument"
      ? [...byLabel.values()].find(
          (s) => sheetLabel(s, t).toLowerCase() === view.instrument.toLowerCase()
        ) ?? null
      : null;

  const showSheet = !!activeSheet;
  const showLyrics = !showSheet && !!page.lyricsChords;

  const shownLyrics = useMemo(() => {
    if (!page.lyricsChords) return "";
    return capoMode
      ? capoShapeLyrics(page.lyricsChords, capoFret)
      : transposeLyrics(page.lyricsChords, offset);
  }, [page.lyricsChords, offset, capoMode, capoFret]);
  const shownKey = !page.songKey
    ? page.songKey
    : capoMode
      ? capoShapeKey(page.songKey, capoFret)
      : offset !== 0
        ? transposeKey(page.songKey, offset)
        : page.songKey;

  const hasSwitcher = byLabel.size > 0 || !!page.lyricsChords;

  return (
    <div className="flex h-full flex-col">
      {/* Kopf */}
      <div className="stage-px shrink-0 pt-3">
        <h1 className="headline text-2xl leading-tight sm:text-3xl">{page.title}</h1>
        <p className="mono-display mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-mute">
          {page.artist && <span>{page.artist}</span>}
          {shownKey && (
            <span>
              {t("songs.list.key")} <span className="text-ink">{shownKey}</span>
            </span>
          )}
          {page.capo != null && <span>{t("songs.list.capo", { capo: page.capo })}</span>}
          {page.tempoBpm && <span>{page.tempoBpm} BPM</span>}
          {page.note && <span className="text-accent-hi">{page.note}</span>}
        </p>
      </div>

      {/* Inhalt */}
      <div className="mt-2 min-h-0 flex-1 overflow-auto">
        {showSheet ? (
          activeSheet!.mime === "application/pdf" ? (
            <object
              data={`/api/files/${activeSheet!.id}`}
              type="application/pdf"
              className="h-full w-full bg-white"
              aria-label={activeSheet!.originalName}
            >
              <p className="p-4 text-sm text-mute">
                {t("stage.song.pdfUnsupported")}{" "}
                <a
                  href={`/api/files/${activeSheet!.id}`}
                  target="_blank"
                  rel="noopener"
                  className="text-accent-hi hover:underline"
                >
                  {t("stage.song.openPdf")}
                </a>
              </p>
            </object>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/files/${activeSheet!.id}`}
              alt={activeSheet!.originalName}
              className="mx-auto h-full w-auto max-w-full bg-white object-contain"
            />
          )
        ) : showLyrics ? (
          <pre
            className="stage-px mono-display whitespace-pre leading-relaxed"
            style={{ fontSize: `${1.1 * fontScale}rem` }}
          >
            {shownLyrics}
          </pre>
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center text-mute">
            {t("stage.song.noContent")}
          </div>
        )}
      </div>

      {/* Fußleiste: Ansicht-Umschalter, Metronom, Werkzeuge */}
      <div className="stage-px stage-pb shrink-0 space-y-2 border-t border-line pt-2">
        {hasSwitcher && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[...byLabel.keys()].map((label) => {
              const active = showSheet && sheetLabel(activeSheet!, t) === label;
              const raw = byLabel.get(label)!.instrument ?? label;
              return (
                <button
                  key={label}
                  type="button"
                  className={`btn btn-stage ${active ? "border-accent bg-accent/20 text-accent-hi" : ""}`}
                  onClick={() => onViewChange({ kind: "instrument", instrument: raw })}
                >
                  {label}
                </button>
              );
            })}
            <button
              type="button"
              className={`btn btn-stage ${!showSheet ? "border-accent bg-accent/20 text-accent-hi" : ""}`}
              onClick={() => onViewChange({ kind: "lyrics" })}
            >
              {t("stage.song.lyrics")}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <StageMetronome initialBpm={page.tempoBpm} onFlash={onMetronomeFlash} />
          <button
            type="button"
            className="btn btn-stage ml-auto"
            onClick={() => setShowTools((v) => !v)}
          >
            {showTools ? t("stage.song.toolsOpen") : t("stage.song.toolsClosed")}
          </button>
        </div>

        {showTools && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="label mb-0 text-xs">{t("stage.song.font")}</span>
              <button type="button" className="btn btn-stage" onClick={() => onFontChange(-0.1)}>
                A−
              </button>
              <button type="button" className="btn btn-stage" onClick={() => onFontChange(0.1)}>
                A+
              </button>
            </div>
            {showLyrics && (
              <div className="flex items-center gap-1">
                <span className="label mb-0 text-xs">{t("songs.transpose.label")}</span>
                <button
                  type="button"
                  className="btn btn-stage"
                  onClick={() => bumpSemitone(-1)}
                >
                  − ½
                </button>
                <span
                  className={`mono-display w-8 text-center text-sm font-bold ${
                    offset !== 0 ? "text-accent-hi" : "text-faint"
                  }`}
                >
                  {offset > 0 ? `+${offset}` : offset}
                </span>
                <button
                  type="button"
                  className="btn btn-stage"
                  onClick={() => bumpSemitone(1)}
                >
                  + ½
                </button>
                <CapoSelect capoFret={capoFret} onChange={setCapo} />
                {offset !== 0 && (
                  <button type="button" className="btn btn-stage" onClick={reset}>
                    ↺
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
