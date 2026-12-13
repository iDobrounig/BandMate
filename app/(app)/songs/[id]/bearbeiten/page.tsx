import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { requireBandContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { songs, songLinks } from "@/lib/db/schema";
import { songAktiv } from "@/lib/db/filters";
import { SongForm } from "@/components/song-form";
import { instrumentSuggestions } from "@/lib/instruments";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("songs.edit.title") };
}

export default async function SongBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { bandId } = await requireBandContext();
  const t = await getT();
  const { id } = await params;
  const songId = Number(id);
  const song = await db.query.songs.findFirst({
    where: and(eq(songs.id, songId), eq(songs.bandId, bandId), songAktiv),
  });
  if (!song) notFound();
  const links = await db.query.songLinks.findMany({
    where: eq(songLinks.songId, songId),
  });

  return (
    <div className="max-w-2xl">
      <Link href={`/songs/${song.id}`} className="text-sm text-mute hover:text-ink">
        {t("songs.edit.back")}
      </Link>
      <h1 className="headline mt-3 text-3xl">{t("songs.edit.heading", { title: song.title })}</h1>
      <div className="card mt-8 p-6">
        <SongForm song={song} links={links} instrumentSuggestions={instrumentSuggestions()} />
      </div>
    </div>
  );
}
