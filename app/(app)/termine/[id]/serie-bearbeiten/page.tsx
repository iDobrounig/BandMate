import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { requireBandContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eventAktiv } from "@/lib/db/filters";
import { fetchSeriesInstances } from "@/lib/queries";
import { EventSeriesForm } from "@/components/event-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("events.seriesEdit.title") };
}

export default async function SerieBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const { id } = await params;
  const eventId = Number(id);

  const event = await db.query.events.findFirst({
    where: and(eq(events.id, eventId), eq(events.bandId, bandId), eventAktiv),
  });
  if (!event || !event.seriesId) notFound();

  const instances = await fetchSeriesInstances(event.seriesId, bandId);
  const today = new Date().toISOString().slice(0, 10);
  const futureCount = instances.filter((i) => i.date >= today).length;
  const pastCount = instances.length - futureCount;

  return (
    <div className="max-w-2xl">
      <Link
        href={`/termine/${event.id}`}
        className="text-sm text-mute hover:text-ink"
      >
        {t("events.backToEvent")}
      </Link>
      <h1 className="headline mt-3 text-3xl">{t("events.seriesEdit.heading", { title: event.title })}</h1>
      <p className="mt-1 text-sm text-faint">
        {t("events.seriesEdit.affects", { count: futureCount })}
        {pastCount > 0 && ` ${t("events.seriesEdit.pastUnchanged", { count: pastCount })}`}
      </p>
      <div className="card mt-8 p-6">
        <EventSeriesForm event={event} futureCount={futureCount} />
      </div>
    </div>
  );
}
