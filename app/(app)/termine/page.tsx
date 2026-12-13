import Link from "next/link";
import { requireBandContext } from "@/lib/auth";
import { fetchEvents, type EventListItem } from "@/lib/queries";
import { EVENT_KIND, ATTENDANCE_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { CalendarSubscribe } from "@/components/calendar-subscribe";
import { calendarFeedPath } from "@/lib/calendar";
import { UndoBanner } from "@/components/undo-banner";
import { IconRepeat } from "@/components/icons";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("events.title") };
}

type Search = { vergangene?: string; undo?: string; q?: string };

export default async function TerminePage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const t = await getT();
  const { user, bandId, calendarToken } = await requireBandContext();
  const params = await searchParams;
  const showPast = params.vergangene === "1";
  const q = (params.q ?? "").toLowerCase().trim();

  const [allUpcoming, allPast] = await Promise.all([
    fetchEvents(user.id, bandId),
    showPast ? fetchEvents(user.id, bandId, { past: true, limit: 20 }) : Promise.resolve([]),
  ]);

  const matches = (e: EventListItem) =>
    !q ||
    e.title.toLowerCase().includes(q) ||
    (e.location ?? "").toLowerCase().includes(q);
  const upcoming = allUpcoming.filter(matches);
  const past = allPast.filter(matches);

  const buildQuery = (overrides: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged: Partial<Search> = {
      q: params.q || undefined,
      vergangene: showPast ? "1" : undefined,
      ...overrides,
    };
    if (merged.q) p.set("q", merged.q);
    if (merged.vergangene) p.set("vergangene", merged.vergangene);
    const qs = p.toString();
    return qs ? `/termine?${qs}` : "/termine";
  };

  return (
    <div>
      <UndoBanner undo={params.undo} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-3xl">{t("events.title")}</h1>
          <p className="mt-1 text-sm text-mute">
            {t("events.intro")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CalendarSubscribe
            feedPath={calendarFeedPath(calendarToken)}
            appUrl={process.env.APP_URL ?? null}
          />
          <Link href="/termine/neu" className="btn btn-primary">
            {t("events.newButton")}
          </Link>
        </div>
      </div>

      <form method="get" className="mt-6 max-w-64">
        <input
          className="input"
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder={t("events.list.searchPlaceholder")}
          aria-label={t("events.list.searchAria")}
        />
        {showPast && <input type="hidden" name="vergangene" value="1" />}
      </form>

      <div className="mt-4 space-y-3">
        {upcoming.length === 0 && (
          <div className="card p-10 text-center text-mute">
            {q ? t("events.list.nothingFound") : t("events.list.empty")}
          </div>
        )}
        {upcoming.map((event) => {
          const kindMeta = EVENT_KIND[event.kind];
          return (
            <Link
              key={event.id}
              href={`/termine/${event.id}`}
              className="card relative flex gap-3 overflow-hidden p-4 pl-6 transition hover:border-accent/40 sm:items-center sm:gap-4"
            >
              <span
                className={`absolute inset-y-0 left-0 w-1.5 ${kindMeta.bar}`}
              />
              <div className="mono-display w-20 shrink-0 text-sm sm:w-24">
                <p className="font-bold">{formatDate(event.date, t.locale)}</p>
                <p className="text-xs text-mute">
                  {event.startTime ? t("events.timeAt", { time: event.startTime }) : ""}
                </p>
              </div>
              <div className="flex flex-1 flex-col gap-1 min-w-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="truncate">{event.title}</span>
                    <span className={`badge ${kindMeta.badge}`}>{t(`status.event.${event.kind}`)}</span>
                    {event.seriesId && (
                      <span className="badge border-line text-faint" title={t("events.partOfSeries")}>
                        <IconRepeat className="size-3" /> {t("events.series")}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-mute">
                    {[event.location, event.setlistName ? t("events.list.setlist", { name: event.setlistName }) : null]
                      .filter(Boolean)
                      .join(" · ") || " "}
                  </p>
                </div>
                <div className="mono-display shrink-0 flex items-center gap-3 text-xs sm:flex-col sm:items-end sm:gap-0.5 sm:text-right">
                  <p>
                    <span className="text-emerald-400">✓ {event.yesCount}</span>{" "}
                    <span className="text-amber-400">? {event.maybeCount}</span>{" "}
                    <span className="text-red-400">✗ {event.noCount}</span>
                  </p>
                  <p
                    className={
                      event.myStatus
                        ? ATTENDANCE_STATUS[event.myStatus].color
                        : "text-faint"
                    }
                  >
                    {event.myStatus
                      ? t("events.list.you", { symbol: ATTENDANCE_STATUS[event.myStatus].symbol })
                      : t("events.list.youOpen")}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}

        <div className="pt-2">
          {showPast ? (
            <>
              <h2 className="headline mb-3 text-lg text-mute">{t("events.list.pastHeading")}</h2>
              <div className="space-y-2 opacity-60">
                {past.map((event) => (
                  <Link
                    key={event.id}
                    href={`/termine/${event.id}`}
                    className="card flex items-center gap-4 p-3 text-sm transition hover:border-accent/40"
                  >
                    <span className="mono-display w-24 shrink-0">
                      {formatDate(event.date, t.locale)}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{event.title}</span>
                    <span className={`badge ${EVENT_KIND[event.kind].badge}`}>
                      {t(`status.event.${event.kind}`)}
                    </span>
                  </Link>
                ))}
                {past.length === 0 && (
                  <p className="text-sm text-faint">{t("events.list.noPast")}</p>
                )}
              </div>
              <Link
                href={buildQuery({ vergangene: undefined })}
                className="mt-3 inline-block text-sm text-mute hover:text-ink"
              >
                {t("events.list.hidePast")}
              </Link>
            </>
          ) : (
            <Link
              href={buildQuery({ vergangene: "1" })}
              className="text-sm text-mute hover:text-ink"
            >
              {t("events.list.showPast")}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
