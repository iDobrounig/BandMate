import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBandContext } from "@/lib/auth";
import { fetchSongDetail, fetchSongReferences, fetchSongUsage } from "@/lib/queries";
import { SONG_STATUS, PRACTICE_STATUS, EVENT_KIND } from "@/lib/constants";
import { formatDuration, formatDateTime, formatDate, formatBytes } from "@/lib/format";
import { VoteButtons } from "@/components/vote-buttons";
import { PracticePicker } from "@/components/practice";
import { CommentForm, DeleteCommentButton } from "@/components/comments";
import { UploadForm, DeleteAttachmentButton } from "@/components/uploads";
import { AudioRecorderButton } from "@/components/audio-recorder";
import { SheetViewer } from "@/components/sheet-viewer";
import { TransposableLyrics } from "@/components/transpose";
import { LinkEmbed } from "@/components/embeds";
import { Metronome } from "@/components/metronome";
import { SongStatusActions, DeleteSongButton } from "@/components/song-actions";
import { IconEdit, IconSheet, IconMic } from "@/components/icons";
import type { PracticeState } from "@/lib/db/schema";
import { getT } from "@/lib/i18n/server";
import { instrumentSuggestions } from "@/lib/instruments";

export default async function SongDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ upload_error?: string }>;
}) {
  const t = await getT();
  const { user, bandId, role } = await requireBandContext();
  const { id } = await params;
  const { upload_error } = await searchParams;
  const data = await fetchSongDetail(Number(id), bandId);
  if (!data) notFound();
  const refs = await fetchSongReferences(Number(id));
  const usage = await fetchSongUsage(Number(id));

  const { song, links, files, comments, votes, practice, allUsers, suggestedByName } =
    data;
  const statusMeta = SONG_STATUS[song.status];
  const myVote = votes.find((v) => v.userId === user.id)?.value ?? 0;
  const upvoters = votes.filter((v) => v.value > 0).map((v) => v.userName);
  const downvoters = votes.filter((v) => v.value < 0).map((v) => v.userName);
  const myPractice: PracticeState =
    practice.find((p) => p.userId === user.id)?.status ?? "not_started";
  const audioFiles = files.filter((f) => f.kind === "audio");
  const sheetFiles = files.filter((f) => f.kind === "sheet");

  const sheetsByInstrument = new Map<string, typeof sheetFiles>();
  for (const file of sheetFiles) {
    const key = file.instrument || "Sonstige";
    sheetsByInstrument.set(key, [...(sheetsByInstrument.get(key) ?? []), file]);
  }

  return (
    <div className="space-y-8">
      {upload_error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          Der Song ist angelegt, aber der Datei-Upload ist fehlgeschlagen. Bitte weiter
          unten bei Noten bzw. Audio erneut versuchen.
        </p>
      )}
      {/* Kopf */}
      <div>
        <Link href="/songs" className="text-sm text-mute hover:text-ink">
          ← Alle Songs
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="headline text-4xl">{song.title}</h1>
              <span className={`badge ${statusMeta.badge}`}>
                <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                {t(`status.song.${song.status}`)}
              </span>
            </div>
            <p className="mt-1 text-mute">
              {song.artist ?? "Interpret unbekannt"}
              {suggestedByName ? ` · vorgeschlagen von ${suggestedByName}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/songs/${song.id}/bearbeiten`} className="btn">
              <IconEdit className="size-4" /> Bearbeiten
            </Link>
            <DeleteSongButton
              songId={song.id}
              title={song.title}
              setlistCount={refs.setlistCount}
              agendaCount={refs.agendaCount}
            />
          </div>
        </div>

        {/* Tuner-Zeile: Tempo / Tonart / Capo / Dauer */}
        <div className="card mt-4 p-4 sm:px-5 sm:py-3">
          <div className="mono-display flex flex-wrap items-center justify-between gap-4 text-sm sm:justify-start sm:gap-x-8">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <span>
                <span className="text-faint">TEMPO </span>
                {song.tempoBpm ? `${song.tempoBpm} BPM` : "–"}
              </span>
              <span>
                <span className="text-faint">TONART </span>
                {song.songKey ?? "–"}
              </span>
              <span>
                <span className="text-faint">CAPO </span>
                {song.capo ?? "–"}
              </span>
              <span>
                <span className="text-faint">DAUER </span>
                {formatDuration(song.durationSeconds)}
              </span>
            </div>
            <div className="w-full sm:w-auto sm:ml-auto">
              <Metronome initialBpm={song.tempoBpm} />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <SongStatusActions
            songId={song.id}
            status={song.status}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Hauptspalte */}
        <div className="min-w-0 space-y-8">
          {/* Voting */}
          {song.status === "suggestion" && (
            <section className="card p-5">
              <h2 className="headline mb-3 text-lg">Wollen wir den spielen?</h2>
              <VoteButtons
                songId={song.id}
                myVote={myVote}
                upvoters={upvoters}
                downvoters={downvoters}
              />
            </section>
          )}

          {/* Links / Embeds */}
          {links.length > 0 && (
            <section className="space-y-3">
              <h2 className="headline text-lg">Anhören</h2>
              {links.map((link) => (
                <LinkEmbed key={link.id} link={link} />
              ))}
            </section>
          )}

          {/* Audio-Dateien */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="headline text-lg">Aufnahmen &amp; Audio</h2>
              <AudioRecorderButton songId={song.id} songTitle={song.title} />
            </div>
            {audioFiles.map((file) => (
              <div key={file.id} className="card p-4">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-semibold">
                    {file.source === "recording" && (
                      <IconMic className="mr-1.5 inline size-3.5 shrink-0 align-[-2px] text-faint" />
                    )}
                    {file.originalName}
                    <span className="ml-2 font-normal text-faint">
                      {formatBytes(file.size)}
                    </span>
                  </p>
                  <div className="flex shrink-0 gap-3 text-xs">
                    <a
                      className="text-accent-hi hover:underline"
                      href={`/api/files/${file.id}?download=1`}
                    >
                      Download
                    </a>
                    <DeleteAttachmentButton
                      attachmentId={file.id}
                      name={file.originalName}
                    />
                  </div>
                </div>
                <audio
                  controls
                  preload="none"
                  className="w-full"
                  src={`/api/files/${file.id}`}
                />
              </div>
            ))}
            <UploadForm songId={song.id} kind="audio" instrumentSuggestions={instrumentSuggestions()} />
          </section>

          {/* Lyrics / Akkorde */}
          {song.lyricsChords && (
            <section>
              <h2 className="headline mb-3 text-lg">Lyrics &amp; Akkorde</h2>
              <TransposableLyrics
                songId={song.id}
                lyrics={song.lyricsChords}
                songKey={song.songKey}
                capo={song.capo}
              />
            </section>
          )}

          {/* Notizen */}
          {song.notes && (
            <section>
              <h2 className="headline mb-3 text-lg">Notizen</h2>
              <div className="card p-5 text-sm whitespace-pre-wrap">{song.notes}</div>
            </section>
          )}

          {/* Kommentare */}
          <section>
            <h2 className="headline mb-3 text-lg">
              Bandchat
              <span className="mono-display ml-2 text-sm text-faint">
                {comments.length}
              </span>
            </h2>
            <div className="space-y-3">
              {comments.map(({ comment, userName }) => (
                <div key={comment.id} className="card p-4">
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-accent-hi">{userName}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-faint">
                        {formatDateTime(comment.createdAt, t.locale)}
                      </span>
                      {(comment.userId === user.id || role === "band_admin") && (
                        <DeleteCommentButton commentId={comment.id} />
                      )}
                    </div>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                </div>
              ))}
              {comments.length === 0 && (
                <p className="text-sm text-faint">Noch keine Kommentare.</p>
              )}
              <CommentForm songId={song.id} />
            </div>
          </section>
        </div>

        {/* Seitenspalte */}
        <div className="min-w-0 space-y-8">
          {/* Übe-Status */}
          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">Mein Übe-Status</h2>
            <PracticePicker songId={song.id} mine={myPractice} />
            <h3 className="label mt-5">Band-Übersicht</h3>
            <ul className="space-y-1.5">
              {allUsers.map((member) => {
                const st: PracticeState =
                  practice.find((p) => p.userId === member.id)?.status ??
                  "not_started";
                const meta = PRACTICE_STATUS[st];
                return (
                  <li key={member.id} className="flex items-center gap-2 text-sm">
                    <span className={`size-2 shrink-0 rounded-full ${meta.color}`} />
                    <span className="min-w-0 truncate">
                      {member.name}
                      {member.instrument && (
                        <span className="text-faint"> · {member.instrument}</span>
                      )}
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-mute">
                      {t(`status.practice.${st}.label`)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Noten */}
          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">Noten</h2>
            {sheetsByInstrument.size === 0 && (
              <p className="mb-3 text-sm text-faint">Noch keine Noten hochgeladen.</p>
            )}
            <div className="space-y-4">
              {[...sheetsByInstrument.entries()].map(([instrument, instrumentFiles]) => (
                <div key={instrument}>
                  <h3 className="label">{instrument}</h3>
                  <ul className="space-y-2">
                    {instrumentFiles.map((file) => (
                      <li key={file.id} className="text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <a
                            className="inline-flex min-w-0 items-center gap-1.5 text-accent-hi hover:underline"
                            href={`/api/files/${file.id}`}
                            target="_blank"
                            rel="noopener"
                          >
                            <IconSheet className="size-4 shrink-0" />
                            <span className="truncate">{file.originalName}</span>
                          </a>
                          <DeleteAttachmentButton
                            attachmentId={file.id}
                            name={file.originalName}
                          />
                        </div>
                        <SheetViewer
                          fileId={file.id}
                          mime={file.mime}
                          name={file.originalName}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-line-soft pt-4">
              <UploadForm songId={song.id} kind="sheet" instrumentSuggestions={instrumentSuggestions()} />
            </div>
          </section>

          {/* Repertoire-Gedächtnis & Rückverweise */}
          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">Wo kommt der Song vor?</h2>
            <div className="mono-display flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <span>
                <span className="text-faint">ZULETZT GEPROBT </span>
                {formatDate(usage.lastRehearsedAt, t.locale)}
              </span>
              <span>
                <span className="text-faint">ZULETZT GESPIELT </span>
                {formatDate(usage.lastPlayedAt, t.locale)}
              </span>
            </div>

            <h3 className="label mt-5">
              Auf {usage.setlists.length} Setliste{usage.setlists.length === 1 ? "" : "n"}
            </h3>
            {usage.setlists.length === 0 ? (
              <p className="text-sm text-faint">Noch auf keiner Setliste.</p>
            ) : (
              <ul className="space-y-1.5">
                {usage.setlists.map((sl) => (
                  <li key={sl.id} className="text-sm">
                    <Link
                      href={`/setlisten/${sl.id}`}
                      className="flex items-center justify-between gap-2 text-accent-hi hover:underline"
                    >
                      <span className="min-w-0 truncate">{sl.name}</span>
                      <span className="mono-display shrink-0 text-xs text-faint">
                        {formatDate(sl.eventDate, t.locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="label mt-5">
              In {usage.agenda.length} Proben-/Gig-Agenda{usage.agenda.length === 1 ? "" : "s"}
            </h3>
            {usage.agenda.length === 0 ? (
              <p className="text-sm text-faint">Noch in keiner Agenda.</p>
            ) : (
              <ul className="space-y-1.5">
                {usage.agenda.map((ev) => (
                  <li key={ev.id} className="text-sm">
                    <Link
                      href={`/termine/${ev.id}`}
                      className="flex items-center justify-between gap-2 text-accent-hi hover:underline"
                    >
                      <span className="min-w-0 truncate">
                        {ev.title}
                        <span className="ml-1.5 text-xs text-faint">
                          {t(`status.event.${ev.kind}`)}
                        </span>
                      </span>
                      <span className="mono-display shrink-0 text-xs text-faint">
                        {formatDate(ev.date, t.locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
