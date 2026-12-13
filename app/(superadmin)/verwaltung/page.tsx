import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bands } from "@/lib/db/schema";
import { CreateBandForm, ToggleBandButton } from "@/components/superadmin-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("superadmin.bands.metaTitle") };
}

export default async function VerwaltungBandsPage() {
  const t = await getT();
  const rows = await db
    .select({
      id: bands.id,
      name: bands.name,
      active: bands.active,
      memberCount: sql<number>`(select count(*) from band_members m where m.band_id = bands.id and m.active = 1)`,
    })
    .from(bands)
    .orderBy(asc(bands.name));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="headline text-3xl">{t("superadmin.bands.title")}</h1>
        <p className="mt-1 text-sm text-mute">
          {t("superadmin.bands.intro")}
        </p>
      </div>

      <section className="card max-w-2xl p-5">
        <h2 className="headline mb-4 text-lg">{t("superadmin.bands.newTitle")}</h2>
        <CreateBandForm />
      </section>

      <section className="space-y-3">
        <h2 className="headline text-lg">{t("superadmin.bands.all", { count: rows.length })}</h2>
        {rows.map((band) => (
          <div key={band.id} className={`card flex flex-wrap items-center gap-3 p-4 ${band.active ? "" : "opacity-50"}`}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                <Link href={`/verwaltung/bands/${band.id}`} className="hover:text-accent-hi hover:underline">
                  {band.name}
                </Link>
                {!band.active && (
                  <span className="badge ml-2 border-line text-faint">{t("superadmin.disabled")}</span>
                )}
              </p>
              <p className="text-sm text-mute">
                {t("superadmin.bands.members", { count: band.memberCount })}
              </p>
            </div>
            <Link href={`/verwaltung/bands/${band.id}`} className="btn btn-sm">{t("common.edit")}</Link>
            <ToggleBandButton bandId={band.id} active={band.active} />
          </div>
        ))}
      </section>
    </div>
  );
}
