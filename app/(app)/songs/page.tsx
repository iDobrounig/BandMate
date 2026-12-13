import Link from "next/link";
import { requireBandContext } from "@/lib/auth";
import { fetchSongList } from "@/lib/queries";
import { SONG_STATUS, STATUS_ORDER } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import type { SongStatus } from "@/lib/db/schema";
import { UndoBanner } from "@/components/undo-banner";
import {
  IconLightbulb,
  IconRepeat,
  IconCheckCircle,
  IconArchive,
  IconMusicNote,
  IconSheet,
  IconComment,
} from "@/components/icons";
import { getT } from "@/lib/i18n/server";

const STATUS_ICON: Record<SongStatus, (p: { className?: string }) => React.ReactNode> = {
  suggestion: IconLightbulb,
  rehearsing: IconRepeat,
  repertoire: IconCheckCircle,
  archived: IconArchive,
};

type Search = { status?: string; q?: string; sort?: string; undo?: string };
type Tab = "all" | SongStatus;

export async function generateMetadata() {
  const t = await getT();
  return { title: t("songs.title") };
}

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const t = await getT();
  const { user, bandId } = await requireBandContext();
  const params = await searchParams;
  const activeTab: Tab =
    params.status === "all" ||
    STATUS_ORDER.includes(params.status as SongStatus)
      ? (params.status as Tab)
      : "all";
  const q = (params.q ?? "").toLowerCase().trim();
  const sort =
    params.sort ??
    (activeTab === "all"
      ? "status"
      : activeTab === "suggestion"
        ? "votes"
        : "title");

  const all = await fetchSongList(user.id, bandId);
  const counts: Record<string, number> = {
    all: all.length,
    ...Object.fromEntries(
      STATUS_ORDER.map((s) => [s, all.filter((song) => song.status === s).length])
    ),
  };

  let list =
    activeTab === "all" ? [...all] : all.filter((song) => song.status === activeTab);
  if (q) {
    list = list.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        (song.artist ?? "").toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => {
    if (sort === "votes") return b.upvotes - b.downvotes - (a.upvotes - a.downvotes);
    if (sort === "neueste") return b.createdAt.getTime() - a.createdAt.getTime();
    if (sort === "ungespielt") {
      // Noch nie geprobt/gespielt sortiert wie ein sehr altes Datum ganz nach oben.
      const av = a.lastEventAt ?? "0000-00-00";
      const bv = b.lastEventAt ?? "0000-00-00";
      if (av !== bv) return av.localeCompare(bv);
    }
    if (sort === "status") {
      const d = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      if (d !== 0) return d;
    }
    return a.title.localeCompare(b.title, "de");
  });

  const query = (overrides: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged = { status: activeTab, q: params.q, sort: params.sort, ...overrides };
    if (merged.status) p.set("status", merged.status);
    if (merged.q) p.set("q", merged.q);
    if (merged.sort) p.set("sort", merged.sort);
    return `/songs?${p.toString()}`;
  };

  return (
    <div>
      <UndoBanner undo={params.undo} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-3xl">{t("songs.title")}</h1>
          <p className="mt-1 text-sm text-mute">
            {t("songs.intro")}
          </p>
        </div>
        <Link href="/songs/neu" className="btn btn-primary">
          {t("songs.suggest")}
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-line-soft pb-px">
        {(["all", ...STATUS_ORDER] as Tab[]).map((tab) => (
          <Link
            key={tab}
            href={query({ status: tab, sort: undefined })}
            className={`rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold transition ${
              tab === activeTab
                ? "border-accent text-accent-hi"
                : "border-transparent text-mute hover:text-ink"
            }`}
          >
            {tab === "all" ? t("songs.tabAll") : t(`status.song.${tab}`)}
            <span className="mono-display ml-1.5 text-xs text-faint">
              {counts[tab]}
            </span>
          </Link>
        ))}
      </div>

      <form className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap" action="/songs" method="get">
        <input type="hidden" name="status" value={activeTab} />
        <input
          className="input w-full sm:max-w-64"
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder={t("songs.search")}
        />
        <select className="input w-full sm:max-w-40" name="sort" defaultValue={sort}>
          {activeTab === "all" && <option value="status">{t("songs.sort.status")}</option>}
          <option value="votes">{t("songs.sort.votes")}</option>
          <option value="title">{t("songs.sort.title")}</option>
          <option value="neueste">{t("songs.sort.newest")}</option>
          <option value="ungespielt">{t("songs.sort.unplayed")}</option>
        </select>
        <button className="btn w-full sm:w-auto" type="submit">
          {t("songs.filter")}
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {list.length === 0 && (
          <div className="card p-10 text-center text-mute">
            {q
              ? t("songs.empty.search")
              : activeTab === "all"
                ? t("songs.empty.all")
                : activeTab === "suggestion"
                  ? t("songs.empty.suggestion")
                  : t("songs.empty.status", { status: t(`status.song.${activeTab}`) })}
          </div>
        )}
        {list.map((song) => {
          const score = song.upvotes - song.downvotes;
          return (
            <Link
              key={song.id}
              href={`/songs/${song.id}`}
              className="card flex items-center gap-4 p-4 transition hover:border-accent/40"
            >
              {activeTab === "all" ? (
                (() => {
                  const StatusIcon = STATUS_ICON[song.status];
                  const meta = SONG_STATUS[song.status];
                  return (
                    <span
                      className={`badge shrink-0 ${meta.badge}`}
                      title={t(`status.song.${song.status}`)}
                      aria-label={t(`status.song.${song.status}`)}
                    >
                      <StatusIcon className="size-4 sm:hidden" />
                      <span
                        className={`hidden size-1.5 rounded-full sm:block ${meta.dot}`}
                      />
                      <span className="hidden sm:inline">{t(`status.song.${song.status}`)}</span>
                    </span>
                  );
                })()
              ) : activeTab === "suggestion" ? (
                <div
                  className={`mono-display w-12 shrink-0 text-center text-xl font-bold ${
                    score > 0
                      ? "text-emerald-400"
                      : score < 0
                        ? "text-red-400"
                        : "text-faint"
                  }`}
                  title={t("songs.list.votesTitle", { up: song.upvotes, down: song.downvotes })}
                >
                  {score > 0 ? `+${score}` : score}
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{song.title}</p>
                <p className="truncate text-sm text-mute flex flex-wrap items-center gap-x-1.5">
                  <span>
                    {song.artist ?? "—"}
                    {song.suggestedByName &&
                    (activeTab === "suggestion" || activeTab === "all")
                      ? ` · ${t("songs.list.suggestedBy", { name: song.suggestedByName })}`
                      : ""}
                  </span>
                  <span className="sm:hidden text-xs text-faint">
                    {song.tempoBpm && ` · ${song.tempoBpm} BPM`}
                    {song.songKey && ` · ${song.songKey}`}
                    {song.capo && ` (${t("songs.list.capo", { capo: song.capo })})`}
                  </span>
                </p>
              </div>
              <div className="mono-display hidden shrink-0 gap-4 text-xs text-mute sm:flex">
                {song.tempoBpm && <span title={t("songs.list.tempo")}>{song.tempoBpm} BPM</span>}
                {song.songKey && <span title={t("songs.list.key")}>{song.songKey}</span>}
                {song.durationSeconds && (
                  <span title={t("songs.list.duration")}>{formatDuration(song.durationSeconds)}</span>
                )}
              </div>
              <div className="flex shrink-0 gap-3 text-xs text-faint">
                {song.audioCount > 0 && (
                  <span className="inline-flex items-center gap-1" title={t("songs.list.audioFiles")}>
                    <IconMusicNote className="size-3.5" /> {song.audioCount}
                  </span>
                )}
                {song.sheetCount > 0 && (
                  <span className="inline-flex items-center gap-1" title={t("songs.list.sheets")}>
                    <IconSheet className="size-3.5" /> {song.sheetCount}
                  </span>
                )}
                {song.commentCount > 0 && (
                  <span className="inline-flex items-center gap-1" title={t("songs.list.comments")}>
                    <IconComment className="size-3.5" /> {song.commentCount}
                  </span>
                )}
                {song.readyCount > 0 && (
                  <span title={t("songs.list.readyMembers")} className="text-emerald-400">
                    ✓ {song.readyCount}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
