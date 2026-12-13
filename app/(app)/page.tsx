import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { requireBandContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { songs, comments, users } from "@/lib/db/schema";
import { fetchSongList, fetchEvents, fetchSetlists, fetchUpcomingPrograms } from "@/lib/queries";
import { fetchReminderStatus } from "@/lib/notifications";
import { fetchTodo, touchLastSeen } from "@/lib/todo";
import { songAktiv } from "@/lib/db/filters";
import { SONG_STATUS, EVENT_KIND, ATTENDANCE_STATUS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import { ReminderStatusLine } from "@/components/reminder-status";
import { TodoBlock } from "@/components/todo-block";
import { PushPrompt } from "@/components/push/push-prompt";
import { vapidPublicKey } from "@/lib/push";
import { getT } from "@/lib/i18n/server";

export default async function DashboardPage() {
  const t = await getT();
  const { user, bandId, role } = await requireBandContext();
  const isAdmin = role === "band_admin";

  // lastSeenAt VOR dem Todo lesen und sofort fortschreiben — so nutzt „neu seit
  // letztem Besuch" den vorigen Wert, und rasche Reloads verlieren ihn nicht.
  const lastSeen = await touchLastSeen(user.id);

  const [allSongs, recentComments, upcomingEvents, allSetlists, reminderStatus, todo, programs] =
    await Promise.all([
      fetchSongList(user.id, bandId),
      db
        .select({ comment: comments, userName: users.name, songTitle: songs.title })
        .from(comments)
        .innerJoin(users, eq(comments.userId, users.id))
        .innerJoin(songs, eq(comments.songId, songs.id))
        .where(and(songAktiv, eq(songs.bandId, bandId)))
        .orderBy(desc(comments.createdAt))
        .limit(6),
      fetchEvents(user.id, bandId, { limit: 4 }),
      fetchSetlists(bandId),
      // Nur Admins sehen die Statuszeile — für alle anderen gar nicht erst laden.
      isAdmin ? fetchReminderStatus() : Promise.resolve(null),
      fetchTodo(user.id, bandId, lastSeen),
      fetchUpcomingPrograms(bandId),
    ]);

  const suggestions = allSongs.filter((s) => s.status === "suggestion");
  const topSuggestions = [...suggestions]
    .sort((a, b) => b.upvotes - b.downvotes - (a.upvotes - a.downvotes))
    .slice(0, 5);
  const rehearsing = allSongs.filter((s) => s.status === "rehearsing");
  const repertoireCount = allSongs.filter((s) => s.status === "repertoire").length;

  const today = new Date().toISOString().slice(0, 10);
  const upcomingSetlists = allSetlists
    .filter((s) => s.eventDate == null || s.eventDate >= today)
    .sort((a, b) => {
      if (!a.eventDate && !b.eventDate) return a.name.localeCompare(b.name, "de");
      if (!a.eventDate) return 1;
      if (!b.eventDate) return -1;
      return a.eventDate.localeCompare(b.eventDate);
    })
    .slice(0, 4);

  const firstName = user.name.split(" ")[0];
  const pushKey = vapidPublicKey();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <img
              src="/icon-192.png"
              alt=""
              className="size-7 rounded-lg"
            />
            <span className="headline text-lg leading-none text-accent">
              BandMate
            </span>
          </div>
          <h1 className="headline mt-1 text-4xl">{t("home.greeting", { name: firstName })}</h1>
          <p className="mt-2 text-sm text-mute">
            {t("home.summaryOpen", { count: suggestions.length })} ·{" "}
            {t("home.summaryRehearsing", { count: rehearsing.length })} ·{" "}
            {t("home.summaryRepertoire", { count: repertoireCount })}
          </p>
        </div>
        <Link href="/songs/neu" className="btn btn-primary">
          {t("home.suggestSong")}
        </Link>
      </div>

      {reminderStatus && <ReminderStatusLine status={reminderStatus} locale={t.locale} />}
      {pushKey && <PushPrompt publicKey={pushKey} />}
      {(todo.gesamt > 0 || programs.probe || programs.gig) && (
        <TodoBlock todo={todo} programs={programs} />
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8 min-w-0">
          {/* Top-Vorschläge */}
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="headline text-xl">{t("home.hot.title")}</h2>
              <Link
                href="/songs?status=suggestion"
                className="text-sm text-mute hover:text-accent-hi"
              >
                {t("home.all")}
              </Link>
            </div>
            {topSuggestions.length === 0 ? (
              <div className="card p-8 text-center text-mute">
                {t("home.hot.empty")}
              </div>
            ) : (
              <div className="space-y-2">
                {topSuggestions.map((song) => {
                  const score = song.upvotes - song.downvotes;
                  return (
                    <Link
                      key={song.id}
                      href={`/songs/${song.id}`}
                      className="card flex items-center gap-4 p-4 transition hover:border-accent/40"
                    >
                      <span
                        className={`mono-display w-10 shrink-0 text-center text-lg font-bold ${
                          score > 0
                            ? "text-emerald-400"
                            : score < 0
                              ? "text-red-400"
                              : "text-faint"
                        }`}
                      >
                        {score > 0 ? `+${score}` : score}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{song.title}</p>
                        <p className="truncate text-sm text-mute">
                          {song.artist ?? "—"}
                          {song.suggestedByName
                            ? ` · ${t("home.hot.by", { name: song.suggestedByName })}`
                            : ""}
                        </p>
                      </div>
                      {song.myVote === 0 && (
                        <span className="badge shrink-0 border-accent/40 bg-accent/10 text-accent-hi">
                          <span className="sm:hidden">{t("home.hot.openShort")}</span>
                          <span className="hidden sm:inline">
                            {t("home.hot.openLong")}
                          </span>
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* In Probe */}
          {rehearsing.length > 0 && (
            <section>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="headline text-xl">{t("home.rehearsing.title")}</h2>
                <Link
                  href="/songs?status=rehearsing"
                  className="text-sm text-mute hover:text-accent-hi"
                >
                  {t("home.all")}
                </Link>
              </div>
              <div className="space-y-2">
                {rehearsing.slice(0, 5).map((song) => (
                  <Link
                    key={song.id}
                    href={`/songs/${song.id}`}
                    className="card flex items-center gap-4 p-4 transition hover:border-accent/40"
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${SONG_STATUS.rehearsing.dot}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{song.title}</p>
                      <p className="truncate text-sm text-mute">{song.artist ?? "—"}</p>
                    </div>
                    <span className="mono-display shrink-0 text-xs text-mute">
                      {t("home.rehearsing.ready", { count: song.readyCount })}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Seitenspalte */}
        <div className="space-y-8 min-w-0">
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="headline text-lg">{t("home.setlists.title")}</h2>
              <Link href="/setlisten" className="text-sm text-mute hover:text-accent-hi">
                {t("home.all")}
              </Link>
            </div>
            {upcomingSetlists.length === 0 ? (
              <div className="card p-8 text-center text-mute">
                {t("home.setlists.empty")}{" "}
                <Link href="/setlisten/neu" className="text-accent-hi hover:underline">
                  {t("home.setlists.create")}
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingSetlists.map((setlist) => (
                  <Link
                    key={setlist.id}
                    href={`/setlisten/${setlist.id}`}
                    className="card flex items-center gap-2 p-4 transition hover:border-accent/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {setlist.name}
                      </span>
                      <span className="mono-display block text-xs text-mute">
                        {setlist.eventDate ? formatDate(setlist.eventDate, t.locale) : t("home.setlists.noDate")}
                      </span>
                    </span>
                    <span className="mono-display shrink-0 text-xs text-faint">
                      {t("home.songCount", { count: setlist.songCount })}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="headline text-lg">{t("home.events.title")}</h2>
              <Link href="/termine" className="text-sm text-mute hover:text-accent-hi">
                {t("home.all")}
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <div className="card p-8 text-center text-mute">
                {t("home.events.empty")}{" "}
                <Link href="/termine" className="text-accent-hi hover:underline">
                  {t("home.events.create")}
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/termine/${event.id}`}
                    className="card flex items-center gap-2 p-4 transition hover:border-accent/40"
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${EVENT_KIND[event.kind].bar}`}
                      title={t(`status.event.${event.kind}`)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {event.title}
                      </span>
                      <span className="mono-display block text-xs text-mute">
                        {formatDate(event.date, t.locale)}
                        {event.startTime ? ` · ${event.startTime}` : ""}
                      </span>
                    </span>
                    <span
                      className={`mono-display shrink-0 text-xs ${
                        event.myStatus
                          ? ATTENDANCE_STATUS[event.myStatus].color
                          : "text-faint"
                      }`}
                    >
                      {event.myStatus
                        ? ATTENDANCE_STATUS[event.myStatus].symbol
                        : t("home.events.open")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="headline mb-3 text-lg">{t("home.chat.title")}</h2>
            {recentComments.length === 0 ? (
              <div className="card p-8 text-center text-mute">{t("home.chat.empty")}</div>
            ) : (
              <div className="space-y-2">
                {recentComments.map(({ comment, userName, songTitle }) => (
                  <Link
                    key={comment.id}
                    href={`/songs/${comment.songId}`}
                    className="card group block p-4 text-sm transition hover:border-accent/40"
                  >
                    <p className="text-xs text-mute">
                      <span className="font-semibold text-accent-hi">
                        {userName}
                      </span>{" "}
                      {t("home.chat.on")}{" "}
                      <span className="font-semibold group-hover:text-accent-hi">
                        {songTitle}
                      </span>{" "}
                      · {formatDateTime(comment.createdAt, t.locale)}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-ink/90">
                      {comment.body}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
