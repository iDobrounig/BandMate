import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBandContext } from "@/lib/auth";
import { fetchEquipmentDetail } from "@/lib/queries";
import { EQUIPMENT_CATEGORY, EQUIPMENT_STATUS } from "@/lib/constants";
import { formatDate, formatBytes, formatFee } from "@/lib/format";
import { EquipmentUploadForm, DeleteEquipmentAttachmentButton } from "@/components/equipment-attachments";
import { DeleteEquipmentButton } from "@/components/equipment-actions";
import { IconEdit } from "@/components/icons";
import { getT } from "@/lib/i18n/server";

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const { id } = await params;
  const data = await fetchEquipmentDetail(Number(id), bandId);
  if (!data) notFound();

  const { equipment, contributions, attachments, createdByName } = data;
  const categoryMeta = EQUIPMENT_CATEGORY[equipment.category];
  const statusMeta = EQUIPMENT_STATUS[equipment.status];
  const photos = attachments.filter((a) => a.kind === "foto");
  const invoices = attachments.filter((a) => a.kind === "rechnung");
  const contributionTotal = contributions.reduce((acc, c) => acc + c.amount, 0);
  const diff = (equipment.acquisitionCost ?? 0) - contributionTotal - (equipment.treasuryAmount ?? 0);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/equipment" className="text-sm text-mute hover:text-ink">
          {t("equipment.detail.back")}
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="headline text-4xl">{equipment.name}</h1>
              <span className={`badge ${categoryMeta.badge}`}>{t(`status.equipmentCategory.${equipment.category}`)}</span>
              <span className={`badge ${statusMeta.badge}`}>
                <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                {t(`status.equipmentStatus.${equipment.status}`)}
              </span>
            </div>
            {createdByName && <p className="mt-1 text-mute">{t("equipment.detail.createdBy", { name: createdByName })}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/equipment/${equipment.id}/bearbeiten`} className="btn">
              <IconEdit className="size-4" /> {t("equipment.detail.edit")}
            </Link>
            <DeleteEquipmentButton equipmentId={equipment.id} name={equipment.name} />
          </div>
        </div>

        <div className="card mt-4 p-4 sm:px-5 sm:py-3">
          <div className="mono-display flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <span>
              <span className="text-faint">{t("equipment.detail.location")}</span>
              {equipment.location ?? "–"}
            </span>
            <span>
              <span className="text-faint">{t("equipment.detail.acquired")}</span>
              {formatDate(equipment.acquisitionDate, t.locale)}
            </span>
            <span>
              <span className="text-faint">{t("equipment.detail.cost")}</span>
              {equipment.acquisitionCost != null ? formatFee(equipment.acquisitionCost, t.locale) : "–"}
            </span>
            <span>
              <span className="text-faint">{t("equipment.detail.contributions")}</span>
              {formatFee(contributionTotal, t.locale)}
            </span>
            <span>
              <span className="text-faint">{t("equipment.detail.treasury")}</span>
              {equipment.treasuryAmount != null ? formatFee(equipment.treasuryAmount, t.locale) : "–"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-8">
          <section className="space-y-3">
            <h2 className="headline text-lg">{t("equipment.detail.photos")}</h2>
            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((file) => (
                  <div key={file.id} className="card space-y-2 p-2">
                    <a href={`/api/equipment-files/${file.id}`} target="_blank" rel="noopener">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/equipment-files/${file.id}`}
                        alt={file.originalName}
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    </a>
                    <div className="flex items-center justify-between gap-2 px-1 pb-1">
                      <span className="truncate text-xs text-faint">{file.originalName}</span>
                      <DeleteEquipmentAttachmentButton attachmentId={file.id} name={file.originalName} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {photos.length === 0 && <p className="text-sm text-faint">{t("equipment.detail.noPhotos")}</p>}
            <EquipmentUploadForm equipmentId={equipment.id} kind="foto" />
          </section>

          <section className="space-y-3">
            <h2 className="headline text-lg">{t("equipment.detail.invoices")}</h2>
            {invoices.length > 0 && (
              <ul className="space-y-2">
                {invoices.map((file) => (
                  <li key={file.id} className="card flex items-center justify-between gap-3 p-3 text-sm">
                    <a
                      className="min-w-0 flex-1 truncate text-accent-hi hover:underline"
                      href={`/api/equipment-files/${file.id}`}
                      target="_blank"
                      rel="noopener"
                    >
                      {file.originalName}
                    </a>
                    <span className="shrink-0 text-xs text-faint">{formatBytes(file.size)}</span>
                    <a
                      className="shrink-0 text-xs text-accent-hi hover:underline"
                      href={`/api/equipment-files/${file.id}?download=1`}
                    >
                      {t("equipment.detail.download")}
                    </a>
                    <DeleteEquipmentAttachmentButton attachmentId={file.id} name={file.originalName} />
                  </li>
                ))}
              </ul>
            )}
            {invoices.length === 0 && <p className="text-sm text-faint">{t("equipment.detail.noInvoices")}</p>}
            <EquipmentUploadForm equipmentId={equipment.id} kind="rechnung" />
          </section>

          {equipment.notes && (
            <section>
              <h2 className="headline mb-3 text-lg">{t("equipment.detail.notes")}</h2>
              <div className="card p-5 text-sm whitespace-pre-wrap">{equipment.notes}</div>
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-8">
          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">{t("equipment.detail.participations")}</h2>
            {contributions.length === 0 ? (
              <p className="text-sm text-faint">{t("equipment.detail.noParticipations")}</p>
            ) : (
              <ul className="space-y-2">
                {contributions.map((c) => (
                  <li key={c.userId} className="text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-medium">{c.userName}</span>
                      <span className="mono-display shrink-0">{formatFee(c.amount, t.locale)}</span>
                    </div>
                    {c.note && <p className="text-xs text-faint">{c.note}</p>}
                  </li>
                ))}
              </ul>
            )}
            <div className="mono-display mt-4 border-t border-line-soft pt-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-faint">{t("equipment.detail.sum")}</span>
                <span>{formatFee(contributionTotal, t.locale)}</span>
              </div>
              {equipment.treasuryAmount != null && equipment.treasuryAmount > 0 && (
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-faint">{t("equipment.detail.treasuryShort")}</span>
                  <span>{formatFee(equipment.treasuryAmount, t.locale)}</span>
                </div>
              )}
              {equipment.acquisitionCost != null && Math.abs(diff) > 0.001 && (
                <div className="mt-1 flex items-center justify-between text-amber-300">
                  <span className="text-faint">{diff > 0 ? t("equipment.detail.openUpper") : t("equipment.detail.overCostUpper")}</span>
                  <span>{formatFee(Math.abs(diff), t.locale)}</span>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
