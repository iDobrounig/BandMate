import Link from "next/link";
import { requireBandContext } from "@/lib/auth";
import { fetchEquipmentList } from "@/lib/queries";
import {
  EQUIPMENT_CATEGORY,
  EQUIPMENT_CATEGORY_ORDER,
  EQUIPMENT_STATUS,
  EQUIPMENT_STATUS_ORDER,
} from "@/lib/constants";
import { formatDate, formatFee } from "@/lib/format";
import type { EquipmentCategory, EquipmentStatus } from "@/lib/db/schema";
import { UndoBanner } from "@/components/undo-banner";
import {
  IconEquipment,
  IconMic,
  IconSpeaker,
  IconLightbulb,
  IconCable,
  IconBox,
  IconCamera,
  IconSheet,
} from "@/components/icons";
import { getT } from "@/lib/i18n/server";

const CATEGORY_ICON: Record<EquipmentCategory, (p: { className?: string }) => React.ReactNode> = {
  amp: IconEquipment,
  mic: IconMic,
  pa_speaker: IconSpeaker,
  light: IconLightbulb,
  cable_accessory: IconCable,
  other: IconBox,
};

export async function generateMetadata() {
  const t = await getT();
  return { title: t("equipment.title") };
}

type Search = { category?: string; status?: string; q?: string; undo?: string };

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const params = await searchParams;
  const category =
    params.category && EQUIPMENT_CATEGORY_ORDER.includes(params.category as EquipmentCategory)
      ? (params.category as EquipmentCategory)
      : undefined;
  const status =
    params.status && EQUIPMENT_STATUS_ORDER.includes(params.status as EquipmentStatus)
      ? (params.status as EquipmentStatus)
      : undefined;
  const q = (params.q ?? "").toLowerCase().trim();

  const all = await fetchEquipmentList(bandId);
  let list = category ? all.filter((e) => e.category === category) : all;
  if (status) list = list.filter((e) => e.status === status);
  if (q) {
    list = list.filter(
      (e) =>
        e.name.toLowerCase().includes(q) || (e.location ?? "").toLowerCase().includes(q)
    );
  }

  return (
    <div>
      <UndoBanner undo={params.undo} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-3xl">{t("equipment.title")}</h1>
          <p className="mt-1 text-sm text-mute">
            {t("equipment.subtitle")}
          </p>
        </div>
        <Link href="/equipment/neu" className="btn btn-primary">
          {t("equipment.add")}
        </Link>
      </div>

      <form className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap" action="/equipment" method="get">
        <input
          className="input w-full sm:max-w-64"
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder={t("equipment.list.searchPlaceholder")}
        />
        <select className="input w-full sm:max-w-48" name="category" defaultValue={category ?? ""}>
          <option value="">{t("equipment.list.allCategories")}</option>
          {EQUIPMENT_CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>{t(`status.equipmentCategory.${c}`)}</option>
          ))}
        </select>
        <select className="input w-full sm:max-w-48" name="status" defaultValue={status ?? ""}>
          <option value="">{t("equipment.list.allStatuses")}</option>
          {EQUIPMENT_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>{t(`status.equipmentStatus.${s}`)}</option>
          ))}
        </select>
        <button className="btn w-full sm:w-auto" type="submit">{t("equipment.list.filter")}</button>
      </form>

      <div className="mt-6 space-y-2">
        {list.length === 0 && (
          <div className="card p-10 text-center text-mute">
            {q || category || status ? t("equipment.list.nothingFound") : t("equipment.list.empty")}
          </div>
        )}
        {list.map((item) => {
          const categoryMeta = EQUIPMENT_CATEGORY[item.category];
          const statusMeta = EQUIPMENT_STATUS[item.status];
          const CategoryIcon = CATEGORY_ICON[item.category];
          const diff =
            item.acquisitionCost != null
              ? item.acquisitionCost - item.contributionTotal - (item.treasuryAmount ?? 0)
              : 0;
          return (
            <Link
              key={item.id}
              href={`/equipment/${item.id}`}
              className="card flex items-center gap-4 p-4 transition hover:border-accent/40"
            >
              <span
                className={`badge shrink-0 ${categoryMeta.badge}`}
                title={t(`status.equipmentCategory.${item.category}`)}
                aria-label={t(`status.equipmentCategory.${item.category}`)}
              >
                <CategoryIcon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="truncate text-sm text-mute">
                  {item.location ?? "—"}
                  {item.acquisitionDate ? t("equipment.list.acquired", { date: formatDate(item.acquisitionDate, t.locale) }) : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-3 text-xs text-faint">
                {item.photoCount > 0 && (
                  <span className="inline-flex items-center gap-1" title={t("equipment.list.photos")}>
                    <IconCamera className="size-3.5" /> {item.photoCount}
                  </span>
                )}
                {item.invoiceCount > 0 && (
                  <span className="inline-flex items-center gap-1" title={t("equipment.list.invoices")}>
                    <IconSheet className="size-3.5" /> {item.invoiceCount}
                  </span>
                )}
              </div>
              <span className={`badge hidden shrink-0 sm:inline-flex ${statusMeta.badge}`}>
                <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                {t(`status.equipmentStatus.${item.status}`)}
              </span>
              <div className="mono-display hidden shrink-0 text-right text-xs text-mute sm:block">
                {item.acquisitionCost != null && <p>{formatFee(item.acquisitionCost, t.locale)}</p>}
                {item.contributionTotal > 0 && (
                  <p className="text-faint">{t("equipment.list.contributed", { amount: formatFee(item.contributionTotal, t.locale) })}</p>
                )}
                {item.acquisitionCost != null && Math.abs(diff) > 0.001 && (
                  <p className="text-amber-300">
                    {t("equipment.list.diffLine", {
                      label: diff > 0 ? t("equipment.list.open") : t("equipment.list.overCost"),
                      amount: formatFee(Math.abs(diff), t.locale),
                    })}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
