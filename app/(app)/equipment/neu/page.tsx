import { requireBandContext } from "@/lib/auth";
import { fetchBandMembers } from "@/lib/queries";
import { EquipmentForm } from "@/components/equipment-form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("equipment.newTitle") };
}

export default async function NeuesEquipmentPage() {
  const t = await getT();
  const { bandId } = await requireBandContext();
  const members = (await fetchBandMembers(bandId)).map((m) => ({
    id: m.id,
    name: m.name,
  }));

  return (
    <div className="max-w-2xl">
      <h1 className="headline text-3xl">{t("equipment.newHeading")}</h1>
      <div className="card mt-6 p-6">
        <EquipmentForm members={members} />
      </div>
    </div>
  );
}
