import { requireBandContext } from "@/lib/auth";
import { SongForm } from "@/components/song-form";
import { instrumentSuggestions } from "@/lib/instruments";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("songs.new.title") };
}

export default async function NeuerSongPage() {
  await requireBandContext();
  const t = await getT();

  return (
    <div className="max-w-2xl">
      <h1 className="headline text-3xl">{t("songs.new.title")}</h1>
      <p className="mt-1 text-sm text-mute">
        {t("songs.new.intro")}
      </p>
      <div className="card mt-8 p-6">
        <SongForm instrumentSuggestions={instrumentSuggestions()} />
      </div>
    </div>
  );
}
