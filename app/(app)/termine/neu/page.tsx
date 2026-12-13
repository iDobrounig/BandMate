import { and, asc, eq } from "drizzle-orm";
import { requireBandContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { setlists } from "@/lib/db/schema";
import { setlistAktiv } from "@/lib/db/filters";
import { EventForm } from "@/components/event-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("events.newTitle") };
}

export default async function NeuerTerminPage() {
  const t = await getT();
  const { bandId } = await requireBandContext();

  const setlistOptions = await db
    .select({ id: setlists.id, name: setlists.name })
    .from(setlists)
    .where(and(eq(setlists.bandId, bandId), setlistAktiv))
    .orderBy(asc(setlists.name));

  return (
    <div className="max-w-2xl">
      <h1 className="headline text-3xl">{t("events.newTitle")}</h1>
      <p className="mt-1 text-sm text-mute">
        {t("events.newIntro")}
      </p>
      <div className="card mt-8 p-6">
        <EventForm setlistOptions={setlistOptions} />
      </div>
    </div>
  );
}
