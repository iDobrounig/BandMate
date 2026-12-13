import { requireBandContext } from "@/lib/auth";
import { SetlistForm } from "@/components/setlist-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("setlists.new.title") };
}

export default async function NeueSetlistePage() {
  const t = await getT();
  await requireBandContext();

  return (
    <div className="max-w-2xl">
      <h1 className="headline text-3xl">{t("setlists.new.title")}</h1>
      <p className="mt-1 text-sm text-mute">
        {t("setlists.new.intro")}
      </p>
      <div className="card mt-8 p-6">
        <SetlistForm />
      </div>
    </div>
  );
}
