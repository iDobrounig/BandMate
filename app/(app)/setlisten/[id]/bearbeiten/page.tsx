import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { requireBandContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { setlists } from "@/lib/db/schema";
import { setlistAktiv } from "@/lib/db/filters";
import { SetlistForm } from "@/components/setlist-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("setlists.edit.title") };
}

export default async function SetlistBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const { id } = await params;
  const setlistId = Number(id);

  const setlist = await db.query.setlists.findFirst({
    where: and(eq(setlists.id, setlistId), eq(setlists.bandId, bandId), setlistAktiv),
  });
  if (!setlist) notFound();

  return (
    <div className="max-w-2xl">
      <Link
        href={`/setlisten/${setlist.id}`}
        className="text-sm text-mute hover:text-ink"
      >
        {t("setlists.edit.back")}
      </Link>
      <h1 className="headline mt-3 text-3xl">{t("setlists.edit.heading", { name: setlist.name })}</h1>
      <div className="card mt-8 p-6">
        <SetlistForm setlist={setlist} />
      </div>
    </div>
  );
}
