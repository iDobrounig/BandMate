import Link from "next/link";
import { requireBandContext } from "@/lib/auth";
import { fetchTrash, purgeExpired } from "@/lib/trash";
import { TRASH_RETENTION_DAYS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { RestoreButton, PurgeButton } from "@/components/trash";
import { IconTrash } from "@/components/icons";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("trash.title") };
}

export default async function PapierkorbPage() {
  const t = await getT();
  const { bandId, role } = await requireBandContext();

  // Opportunistisch aufräumen: so bleibt der Papierkorb auch dann korrekt,
  // wenn der Cron-Job (npm run trash:purge) nicht eingerichtet ist.
  await purgeExpired();

  const eintraege = await fetchTrash(bandId, t);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <IconTrash className="size-7 text-mute" />
        <h1 className="headline text-3xl">{t("trash.title")}</h1>
      </div>
      <p className="mt-2 text-sm text-mute">
        {t("trash.intro", { days: TRASH_RETENTION_DAYS })}
      </p>

      {eintraege.length === 0 ? (
        <div className="card mt-8 p-10 text-center text-mute">
          {t("trash.empty")}
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {eintraege.map((eintrag) => (
            <li
              key={`${eintrag.kind}-${eintrag.id}`}
              className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="badge border-line text-faint">
                    {t(`trash.kind.${eintrag.kind}`)}
                  </span>
                  <span className="min-w-0 truncate font-semibold">
                    {eintrag.label}
                  </span>
                </p>
                {/* Bewusst kein `truncate`: sonst fällt auf schmalen Schirmen
                    ausgerechnet das „von wem" hinten weg. */}
                <p className="mt-1 text-sm text-mute">
                  {eintrag.sublabel ? `${eintrag.sublabel} · ` : ""}
                  {t("trash.deleted", { date: formatDateTime(eintrag.deletedAt, t.locale) })}
                  {eintrag.deletedByName ? t("trash.deletedBy", { name: eintrag.deletedByName }) : ""}
                </p>
              </div>

              <span
                className={`mono-display shrink-0 text-xs ${
                  eintrag.restTage <= 3 ? "text-amber-400" : "text-faint"
                }`}
                title={t("trash.daysLeftTitle", { count: eintrag.restTage })}
              >
                {t("trash.daysLeft", { count: eintrag.restTage })}
              </span>

              <div className="flex shrink-0 flex-wrap gap-2">
                <RestoreButton
                  kind={eintrag.kind}
                  id={eintrag.id}
                  label={eintrag.label}
                />
                {role === "band_admin" && (
                  <PurgeButton
                    kind={eintrag.kind}
                    id={eintrag.id}
                    label={eintrag.label}
                    count={eintrag.count}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {role !== "band_admin" && eintraege.length > 0 && (
        <p className="mt-6 text-xs text-faint">
          {t("trash.adminOnly")}
        </p>
      )}

      <p className="mt-8 text-xs text-faint">
        {t("trash.notBackup", { days: TRASH_RETENTION_DAYS })}{" "}
        <Link href="/hilfe#papierkorb" className="underline hover:text-mute">
          {t("trash.moreInHelp")}
        </Link>
      </p>
    </div>
  );
}
