import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBandContext } from "@/lib/auth";
import { getSetlistPrintData } from "@/lib/queries";
import { formatDate, formatDuration } from "@/lib/format";
import { PrintButton, PrintViewSwitcher } from "@/components/setlist-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("setlists.print.title") };
}

export default async function SetlistDruckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const { id } = await params;
  const setlistId = Number(id);

  const data = await getSetlistPrintData(setlistId, bandId);
  if (!data) notFound();
  const { setlist, items, structure, cmp, sectionSummaries } = data;

  return (
    <div>
      <div className="print-hidden mb-6 flex items-center justify-between gap-4">
        <Link href={`/setlisten/${setlistId}`} className="text-sm text-mute hover:text-ink">
          {t("setlists.print.back")}
        </Link>
        <div className="flex items-center gap-3">
          <PrintViewSwitcher setlistId={setlistId} active="voll" />
          <PrintButton />
        </div>
      </div>

      {/* Weißes „Blatt" — am Bildschirm Vorschau, beim Druck die Seite selbst */}
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-10 text-neutral-900 shadow-2xl print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="border-b-2 border-neutral-900 pb-4">
          <h1 className="text-3xl font-bold tracking-tight">{setlist.name}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {setlist.eventDate ? formatDate(setlist.eventDate, t.locale) : ""}
            {setlist.notes ? ` · ${setlist.notes}` : ""}
          </p>
        </header>

        <table className="mt-6 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-neutral-300 text-xs uppercase tracking-wider text-neutral-500">
              <th className="w-8 py-2 pr-2">#</th>
              <th className="py-2 pr-4">{t("setlists.print.colSong")}</th>
              <th className="w-20 py-2 pr-4">{t("setlists.print.colKey")}</th>
              <th className="w-16 py-2 pr-4">{t("setlists.print.colCapo")}</th>
              <th className="w-24 py-2 pr-4">{t("setlists.print.colTempo")}</th>
              <th className="w-16 py-2">{t("setlists.print.colDuration")}</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              let n = 0;
              return items.map((item) => {
                if (item.kind === "section") {
                  n = 0;
                  const sum = sectionSummaries.get(item.id);
                  return (
                    <tr key={item.id} className="border-b-2 border-neutral-300">
                      <td colSpan={6} className="pt-5 pb-1">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-bold uppercase tracking-wide">
                            {item.label ?? t("setlists.defaultSetLabel")}
                          </span>
                          {sum && (
                            <span className="font-mono text-xs text-neutral-500">
                              {t("setlists.sectionSummary", {
                                count: sum.songCount,
                                duration: formatDuration(sum.seconds),
                              })}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                }
                if (item.kind === "break") {
                  const m = item.breakSeconds ? Math.round(item.breakSeconds / 60) : 0;
                  return (
                    <tr key={item.id}>
                      <td
                        colSpan={6}
                        className="py-2 text-center text-xs italic text-neutral-500"
                      >
                        {item.label
                          ? t("setlists.print.breakLabeled", { minutes: m, label: item.label })
                          : t("setlists.print.break", { minutes: m })}
                      </td>
                    </tr>
                  );
                }
                n += 1;
                return (
                  <tr key={item.id} className="border-b border-neutral-200">
                    <td className="py-2.5 pr-2 font-mono text-sm text-neutral-400">{n}</td>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold leading-tight">{item.title}</p>
                      <p className="text-xs text-neutral-500">
                        {item.artist ?? ""}
                        {item.note ? (
                          <span className="font-semibold text-neutral-700">
                            {item.artist ? " — " : ""}
                            {item.note}
                          </span>
                        ) : null}
                      </p>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-sm">{item.songKey ?? "–"}</td>
                    <td className="py-2.5 pr-4 font-mono text-sm">{item.capo ?? "–"}</td>
                    <td className="py-2.5 pr-4 font-mono text-sm">
                      {item.tempoBpm ? `${item.tempoBpm} BPM` : "–"}
                    </td>
                    <td className="py-2.5 font-mono text-sm">
                      {formatDuration(item.durationSeconds)}
                    </td>
                  </tr>
                );
              });
            })()}
          </tbody>
          <tfoot className="border-t-2 border-neutral-900">
            <tr>
              <td colSpan={4} />
              <td className="py-2 pr-4 text-right text-sm font-semibold">{t("setlists.print.music")}</td>
              <td className="py-2 font-mono text-sm">
                {formatDuration(structure.musicSeconds)}
              </td>
            </tr>
            {structure.breakSeconds > 0 && (
              <>
                <tr>
                  <td colSpan={4} />
                  <td className="py-1 pr-4 text-right text-sm font-semibold">{t("setlists.print.breaks")}</td>
                  <td className="py-1 font-mono text-sm">
                    {formatDuration(structure.breakSeconds)}
                  </td>
                </tr>
                <tr>
                  <td colSpan={4} />
                  <td className="py-1 pr-4 text-right text-sm font-bold">{t("setlists.print.total")}</td>
                  <td className="py-1 font-mono text-sm font-bold">
                    {formatDuration(structure.totalSeconds)}
                  </td>
                </tr>
              </>
            )}
            {cmp && (
              <tr>
                <td colSpan={4} />
                <td className="py-1 pr-4 text-right text-sm font-semibold">
                  {t("setlists.print.target", { target: formatDuration(setlist.targetSeconds!) })}
                </td>
                <td className="py-1 font-mono text-sm">
                  {t(cmp.over ? "setlists.print.over" : "setlists.print.under", {
                    diff: formatDuration(cmp.diffSeconds),
                  })}
                </td>
              </tr>
            )}
          </tfoot>
        </table>
      </div>
    </div>
  );
}
